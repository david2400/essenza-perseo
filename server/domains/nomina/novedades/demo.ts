import "server-only";

import { ACTIVOS } from "@/server/demo/base";
import { NOVEDADES } from "@/server/demo/nomina";
import { ServerApiError } from "@/server/lib/types";
import { lineasPlano } from "./plano";
import type { IConceptoNovedad, IFrecuencia, INovedadDatos, INovedadDetalle, INovedadNomina, IPlanoDatos, IPlanoFila, TipoNovedad } from "./types";

/** Datos de ejemplo de Novedades. Las reglas completas están en perseo_java. */
const concepto = (id: number, nombre: string, clase: TipoNovedad, tipo: IConceptoNovedad["tipo"]): IConceptoNovedad => ({ id, codigo: String(id).padStart(3, "0"), nombre, clase, tipo, conFactura: id === 53 });
const CONCEPTOS = [
  concepto(12, "Bonificación extralegal", "OI", "Devengo"),
  concepto(14, "Auxilio extralegal", "OID", "Devengo"),
  concepto(20, "Incapacidad", "IC", "Devengo"),
  concepto(22, "Licencia de maternidad", "LMA", "Devengo"),
  concepto(24, "Licencia remunerada", "LR", "Devengo"),
  concepto(25, "Licencia no remunerada", "NR", "Deducción"),
  concepto(120, "Embargo judicial", "EMB", "Deducción"),
  concepto(130, "Libranza", "DDN", "Deducción"),
  concepto(53, "Crédito en puntos de venta", "DDN", "Deducción"),
];

const acciones = (estado: INovedadNomina["estado"], clase: TipoNovedad | null) => {
  const abierta = estado === "Pendiente" || estado === "Activa";
  return { editable: abierta && clase !== null && clase !== "IC", anulable: estado === "Pendiente", terminable: estado === "Activa" && clase !== "IC" && clase !== "LMA" };
};

let novedades: INovedadNomina[] = NOVEDADES.filter((n) => n.estado === "Pendiente" || n.estado === "Aplicada").map((n) => {
  const c = CONCEPTOS.find((x) => n.concepto.endsWith(x.nombre));
  const estado = n.estado === "Aplicada" ? "Activa" : "Pendiente";
  return { id: n.id, empleadoId: n.empleadoId, cedula: n.cedula, nombre: n.nombre, conceptoId: c?.id ?? 0, concepto: n.concepto, clase: c?.clase ?? null, tipo: n.tipo, fechaInicial: n.fechaInicial, fechaFinal: n.fechaFinal, valor: n.valor, porcentaje: null, cuota: null, cuotas: 1, saldo: n.valor, documento: n.documento, observacion: n.observacion, usuario: n.usuario, estado, ...acciones(estado, c?.clase ?? null) };
});
const datos = new Map<number, INovedadDatos>();

const buscar = (id: number) => {
  const n = novedades.find((x) => x.id === id);
  if (!n) throw new ServerApiError({ message: "La novedad no existe.", status: 404 });
  return n;
};
const cambiarEstado = (id: number, estado: INovedadNomina["estado"]) => {
  const n = buscar(id);
  novedades = novedades.map((x) => (x.id === id ? { ...x, estado, ...acciones(estado, n.clase) } : x));
};

function validar(f: INovedadDatos) {
  const e = ACTIVOS.find((x) => x.id === f.empleadoId);
  const c = CONCEPTOS.find((x) => x.id === f.conceptoId);
  if (!e || !c) throw new ServerApiError({ message: "Seleccione el empleado y el concepto.", status: 400 });
  if (!f.fechaInicial) throw new ServerApiError({ message: "La fecha inicial es obligatoria.", status: 400 });
  if (f.fechaFinal && f.fechaFinal < f.fechaInicial) throw new ServerApiError({ message: "La fecha final no puede ser menor que la inicial.", status: 400 });
  return { e, c };
}

function filasPlano(p: IPlanoDatos): (IPlanoFila & { empleadoId?: number; factura: string })[] {
  return lineasPlano(p.contenido, p.separador).map((l) => {
    const e = ACTIVOS.find((x) => x.cedula === l.llave);
    const error = !e ? "El empleado no existe" : !(l.valor > 0) ? "El valor debe ser mayor que cero" : p.conceptoId === 53 && !l.factura ? "Falta la factura en la tercera columna" : null;
    return { fila: l.fila, llave: l.llave, nombre: e?.nombre ?? "", empleadoId: e?.id, factura: l.factura, valor: l.valor, cuota: error ? null : l.valor, cuotas: error ? null : 1, error, aviso: null };
  });
}

export const novedadDemo = {
  list: async (): Promise<INovedadNomina[]> => novedades.filter((n) => n.estado === "Pendiente" || n.estado === "Activa"),
  deEmpleado: async (empleadoId: number): Promise<INovedadNomina[]> => novedades.filter((n) => n.empleadoId === empleadoId && n.estado !== "Anulada"),
  conceptos: async (): Promise<IConceptoNovedad[]> => CONCEPTOS,
  frecuencias: async (): Promise<IFrecuencia[]> => [{ id: 1, nombre: "Quincenal" }, { id: 2, nombre: "Mensual" }],
  async detalle(id: number): Promise<INovedadDetalle> {
    const n = buscar(id);
    return { novedad: n, datos: datos.get(id) ?? { empleadoId: n.empleadoId, conceptoId: n.conceptoId, fechaInicial: n.fechaInicial, fechaFinal: n.fechaFinal, valor: n.valor, cuota: n.valor, cuotas: 1, modalidad: "U", documento: n.documento, observacion: n.observacion } };
  },
  async previsualizar(f: INovedadDatos): Promise<string[]> {
    validar(f);
    return [];
  },
  async guardar(f: INovedadDatos, id: number | null): Promise<string[]> {
    const { e, c } = validar(f);
    const nuevoId = id ?? Math.max(0, ...novedades.map((x) => x.id)) + 1;
    const n: INovedadNomina = { id: nuevoId, empleadoId: e.id, cedula: e.cedula, nombre: e.nombre, conceptoId: c.id, concepto: c.nombre, clase: c.clase, tipo: c.tipo, fechaInicial: f.fechaInicial, fechaFinal: f.fechaFinal ?? null, valor: f.valor ?? null, porcentaje: f.porcentaje ?? null, cuota: f.cuota ?? null, cuotas: f.indefinido ? -999 : (f.cuotas ?? null), saldo: f.valor ?? null, documento: f.documento ?? "", observacion: f.observacion ?? "", usuario: "Usuario actual", estado: "Pendiente", ...acciones("Pendiente", c.clase) };
    datos.set(nuevoId, f);
    novedades = [n, ...novedades.filter((x) => x.id !== nuevoId)];
    return [];
  },
  anular: async (id: number) => cambiarEstado(id, "Anulada"),
  terminar: async (id: number) => cambiarEstado(id, "Terminada"),
  prorrogables: async (empleadoId: number, fecha: string): Promise<INovedadNomina[]> => novedades.filter((n) => n.empleadoId === empleadoId && n.clase === "IC" && n.estado !== "Anulada" && !!n.fechaFinal && n.fechaFinal < fecha),
  async finLicencia(_empleadoId: number, inicio: string): Promise<string> {
    const d = new Date(`${inicio}T00:00:00Z`);
    d.setUTCDate(d.getUTCDate() + 125);
    return d.toISOString().slice(0, 10);
  },
  validarPlano: async (p: IPlanoDatos): Promise<IPlanoFila[]> => filasPlano(p),
  async cargarPlano(p: IPlanoDatos): Promise<IPlanoFila[]> {
    const filas = filasPlano(p);
    for (const f of filas) {
      if (!f.error) await novedadDemo.guardar({ empleadoId: f.empleadoId!, conceptoId: p.conceptoId, fechaInicial: p.fechaInicial, valor: f.valor, cuota: f.valor, cuotas: 1, documento: f.factura, observacion: "Descuento subido por archivo plano" }, null);
    }
    return filas;
  },
};
