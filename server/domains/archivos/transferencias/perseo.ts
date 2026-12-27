import "server-only";

import { perseoArchivo, perseoFetch } from "@/server/lib/server-fetch";
import { txt, type Dto } from "@/server/lib/perseo-catalogos";
import type {
  IArchivoPlano,
  IEncabezadoTransferenciaMes,
  IErrorSalida,
  ILineaFondoCesantias,
  ILineaTransferencia,
  IResultadoFondoCesantias,
  IResultadoTransferencia,
  ITablaReporte,
} from "./types";

/**
 * Transferencias bancarias y plano de cesantías contra `/payroll/outputs/bank` (ArchivosPlanos del PHP):
 * por año, mes, periodo (1, 2, 0 prima, 99 liquidaciones) y unidad de pago se genera, consulta, descarga y cierra.
 */
const B = "/payroll/outputs/bank";
const n = (v: unknown) => Number(v ?? 0);

/** valor_traslado viene en centavos como texto (los dos últimos dígitos son decimales). */
function centavos(v: unknown): number {
  const s = txt(v).trim();
  if (!s) return 0;
  const negativo = s.includes("-");
  return (Number(s.replace("-", "")) / 100) * (negativo ? -1 : 1);
}

function aLinea(r: Dto): ILineaTransferencia {
  return {
    empleadoId: n(r.employee_id),
    unidadId: (r.business_unit_id as number | null) ?? null,
    clase: txt(r.settlement_class),
    periodo: n(r.period),
    referencia: txt(r.referencia).trim(),
    cuenta: txt(r.cta_origen).trim(),
    tipoCuenta: txt(r.tipo_cta).trim(),
    banco: txt(r.cod_banco).trim(),
    valor: centavos(r.valor_traslado),
    tipoIdentificacion: txt(r.tipo_identificacion).trim(),
    resultado: txt(r.resultado).trim(),
    mensaje: txt(r.mensaje_rta).trim(),
    fechaAplicacion: txt(r.fecha_aplicacion).trim(),
    motivo: txt(r.motivo).trim(),
  };
}

export const aError = (r: Dto): IErrorSalida => ({
  error: txt(r.error),
  empleadoId: (r.employee_id as number | null) ?? null,
  cedula: txt(r.document_number),
  nombre: txt(r.name),
  valor: txt(r.value),
});

export const aTablaReporte = (r: Dto): ITablaReporte => ({
  clave: txt(r.key),
  titulo: txt(r.title),
  columnas: ((r.columns ?? []) as unknown[]).map(txt),
  filas: (r.rows ?? []) as Record<string, unknown>[],
});

function aResultado(r: Dto): IResultadoTransferencia {
  const h = r.header as Dto | null;
  return {
    cerrado: r.closed === true,
    lineas: ((r.lines ?? []) as Dto[]).map(aLinea),
    encabezado: h ? Object.fromEntries(Object.entries(h).map(([k, v]) => [k, txt(v)])) : null,
    errores: ((r.errors ?? []) as Dto[]).map(aError),
    empleados: n(r.employees),
    total: n(r.total_pesos),
  };
}

function aFondo(r: Dto): ILineaFondoCesantias {
  const nombre = [r.first_name, r.second_name, r.first_last_name, r.second_last_name].map((x) => txt(x).trim()).filter(Boolean).join(" ");
  return {
    empleadoId: n(r.employee_id),
    unidadId: (r.business_unit_id as number | null) ?? null,
    tipoDocumento: txt(r.document_type).trim(),
    cedula: txt(r.document_number).trim(),
    nombre,
    salario: n(r.salary),
    aporte: n(r.contribution),
    fondo: txt(r.fund_code).trim(),
  };
}

const aFondoResultado = (r: Dto): IResultadoFondoCesantias => ({
  cerrado: r.closed === true,
  duplicados: r.duplicates_block_output === true,
  lineas: ((r.lines ?? []) as Dto[]).map(aFondo),
});

const ruta = (a: number, m: number, p: number, u: number) => `${B}/transfers/${a}/${m}/${p}/units/${u}`;

export const transferenciaPerseo = {
  async consultar(anio: number, mes: number, periodo: number, unidadId: number): Promise<IResultadoTransferencia> {
    return aResultado(await perseoFetch.get<Dto>(ruta(anio, mes, periodo, unidadId)));
  },
  async generar(anio: number, mes: number, periodo: number, unidadId: number): Promise<IResultadoTransferencia> {
    return aResultado(await perseoFetch.post<Dto>(ruta(anio, mes, periodo, unidadId)));
  },
  async archivo(anio: number, mes: number, periodo: number, unidadId: number): Promise<IArchivoPlano> {
    return perseoArchivo(`${ruta(anio, mes, periodo, unidadId)}/file`);
  },
  async cerrar(anio: number, mes: number, periodo: number, unidadId: number): Promise<number> {
    return n(await perseoFetch.post<number>(`${ruta(anio, mes, periodo, unidadId)}/close`));
  },
  async borrarBorradores(anio: number, mes: number, periodo: number): Promise<number> {
    return n(await perseoFetch.delete<number>(`${B}/transfers/${anio}/${mes}/${periodo}/drafts`));
  },
  async encabezadosMes(anio: number, mes: number): Promise<IEncabezadoTransferenciaMes[]> {
    return (await perseoFetch.get<Dto[]>(`${B}/transfers/${anio}/${mes}/headers`)).map((r) => ({
      anio: n(r.year),
      mes: n(r.month),
      periodo: n(r.period),
      unidadId: (r.business_unit_id as number | null) ?? null,
      unidad: txt(r.business_unit_name),
      alcance: txt(r.settlement_scope),
      empleados: n(r.employees),
      total: n(r.total_cents) / 100,
    }));
  },
  async monitor(anio: number, mes: number, periodo: number, unidadId: number): Promise<ITablaReporte[]> {
    return (await perseoFetch.get<Dto[]>(`/payroll/outputs/reports/monitors/transfers/${anio}/${mes}/${periodo}/units/${unidadId}`)).map(aTablaReporte);
  },
  // ---------------------------------------------------------------- cesantías (periodo C)
  async consultarCesantias(anio: number, unidadId: number): Promise<IResultadoFondoCesantias> {
    return aFondoResultado(await perseoFetch.get<Dto>(`${B}/severance/${anio}/units/${unidadId}`));
  },
  async generarCesantias(anio: number, mes: number, unidadId: number): Promise<IResultadoFondoCesantias> {
    return aFondoResultado(await perseoFetch.post<Dto>(`${B}/severance/${anio}/${mes}/units/${unidadId}`));
  },
  async archivoCesantias(anio: number, unidadId: number): Promise<IArchivoPlano> {
    return perseoArchivo(`${B}/severance/${anio}/units/${unidadId}/file`);
  },
  async cerrarCesantias(anio: number): Promise<number> {
    return n(await perseoFetch.post<number>(`${B}/severance/${anio}/close`));
  },
};
