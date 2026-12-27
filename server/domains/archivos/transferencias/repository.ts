import "server-only";

import { ACTIVOS, UNIDADES } from "@/server/demo/base";
import { modoDemo } from "@/server/lib/fuente-datos";
import { ServerApiError } from "@/server/lib/types";
import { transferenciaPerseo as api } from "./perseo";
import type {
  IArchivoPlano,
  IEncabezadoTransferenciaMes,
  ILineaFondoCesantias,
  ILineaTransferencia,
  IResultadoFondoCesantias,
  IResultadoTransferencia,
  ITablaReporte,
} from "./types";

/**
 * Transferencias bancarias y plano de cesantías (ArchivosPlanos del PHP).
 * PERSEO_DEMO=true: estructura calculada sobre los empleados de ejemplo; si no, perseo.ts.
 */
const generadas = new Map<string, { cerrado: boolean }>([["2026-11-2-1", { cerrado: true }]]);
const cesantiasGeneradas = new Map<string, boolean>();
let cesantiasCerradas = new Set<number>();
const clave = (a: number, m: number, p: number, u: number) => `${a}-${m}-${p}-${u}`;
const empleadosUnidad = (u: number) => ACTIVOS.filter((e) => e.unidad === UNIDADES[u - 1]);

function lineasDemo(p: number, u: number): ILineaTransferencia[] {
  const factor = p === 0 ? 0.5 : p === 99 ? 0.8 : 0.5;
  return empleadosUnidad(u).map((e) => ({
    empleadoId: e.id,
    unidadId: u,
    clase: p === 0 ? "P" : p === 99 ? "L" : "N",
    periodo: p,
    referencia: e.cedula,
    cuenta: e.cuenta,
    tipoCuenta: "CA",
    banco: e.banco,
    valor: Math.round(e.salario * factor),
    tipoIdentificacion: e.tipoDocumento === "CC" ? "01" : "04",
    resultado: "",
    mensaje: "",
    fechaAplicacion: "",
    motivo: "",
  }));
}

function resultadoDemo(a: number, m: number, p: number, u: number): IResultadoTransferencia {
  const g = generadas.get(clave(a, m, p, u));
  const lineas = g ? lineasDemo(p, u) : [];
  const total = lineas.reduce((s, l) => s + l.valor, 0);
  return {
    cerrado: g?.cerrado ?? false,
    lineas,
    encabezado: g ? { tipo_registro: "RC", nit: "8900003810", cod_servicio: "NOMI", cta_empresa: "000000123456", tipo_cta: "CA", cod_banco: "000051", valor_total_traslados: String(total * 100).padStart(18, "0"), nro_total_traslado: String(lineas.length).padStart(6, "0"), fecha_proceso: `${a}${String(m).padStart(2, "0")}15` } : null,
    errores: [],
    empleados: lineas.length,
    total,
  };
}

const base64 = (texto: string) => Buffer.from(texto, "utf-8").toString("base64");

function fondoDemo(a: number, u: number): IResultadoFondoCesantias {
  const lineas: ILineaFondoCesantias[] = cesantiasGeneradas.has(`${a}-${u}`)
    ? empleadosUnidad(u).map((e) => ({ empleadoId: e.id, unidadId: u, tipoDocumento: e.tipoDocumento, cedula: e.cedula, nombre: e.nombre, salario: e.salario, aporte: e.salario, fondo: e.cesantias }))
    : [];
  return { cerrado: cesantiasCerradas.has(a), duplicados: false, lineas };
}

export const transferenciaRepository = {
  async consultar(a: number, m: number, p: number, u: number): Promise<IResultadoTransferencia> {
    if (!modoDemo()) return api.consultar(a, m, p, u);
    return resultadoDemo(a, m, p, u);
  },
  async generar(a: number, m: number, p: number, u: number): Promise<IResultadoTransferencia> {
    if (!modoDemo()) return api.generar(a, m, p, u);
    const k = clave(a, m, p, u);
    if (!generadas.get(k)?.cerrado) generadas.set(k, { cerrado: false });
    return resultadoDemo(a, m, p, u);
  },
  async archivo(a: number, m: number, p: number, u: number): Promise<IArchivoPlano> {
    if (!modoDemo()) return api.archivo(a, m, p, u);
    const r = resultadoDemo(a, m, p, u);
    const texto = [r.encabezado ? Object.values(r.encabezado).join("") : "", ...r.lineas.map((l) => `TR${l.referencia.padStart(15, "0")}${l.cuenta.padStart(17, "0")}${l.tipoCuenta}${String(Math.round(l.valor * 100)).padStart(18, "0")}`)].filter(Boolean).join("\r\n");
    return { nombre: "archivo_transferencia.txt", base64: base64(texto) };
  },
  /** Como cerrarMes del PHP: sin registros pendientes avisa "No hay registros pendientes de cierre". */
  async cerrar(a: number, m: number, p: number, u: number): Promise<number> {
    let filas: number;
    if (!modoDemo()) filas = await api.cerrar(a, m, p, u);
    else {
      const k = clave(a, m, p, u);
      const g = generadas.get(k);
      filas = g && !g.cerrado ? lineasDemo(p, u).length : 0;
      if (filas) generadas.set(k, { cerrado: true });
    }
    if (!filas) throw new ServerApiError({ message: "No hay registros pendientes de cierre", status: 409 });
    return filas;
  },
  async borrarBorradores(a: number, m: number, p: number): Promise<number> {
    if (!modoDemo()) return api.borrarBorradores(a, m, p);
    let n = 0;
    for (const [k, g] of [...generadas]) if (k.startsWith(`${a}-${m}-${p}-`) && !g.cerrado) {
      generadas.delete(k);
      n++;
    }
    return n;
  },
  async encabezadosMes(a: number, m: number): Promise<IEncabezadoTransferenciaMes[]> {
    if (!modoDemo()) return api.encabezadosMes(a, m);
    return [...generadas.keys()]
      .map((k) => k.split("-").map(Number) as [number, number, number, number])
      .filter(([ka, km]) => ka === a && km === m)
      .map(([, , p, u]) => {
        const r = resultadoDemo(a, m, p, u);
        return { anio: a, mes: m, periodo: p, unidadId: u, unidad: UNIDADES[u - 1] ?? "", alcance: p === 99 ? "Liquidaciones" : "Nómina", empleados: r.empleados, total: r.total };
      });
  },
  async monitor(a: number, m: number, p: number, u: number): Promise<ITablaReporte[]> {
    if (!modoDemo()) return api.monitor(a, m, p, u);
    const xs = empleadosUnidad(u).slice(0, 3);
    return [
      { clave: "p1", titulo: "Empleados en nómina que no están en la transferencia", columnas: ["CEDULA", "NOMBRE", "VALOR_NOMINA"], filas: xs.slice(0, 1).map((e) => ({ CEDULA: e.cedula, NOMBRE: e.nombre, VALOR_NOMINA: Math.round(e.salario / 2) })) },
      { clave: "p2", titulo: "Diferencias entre la transferencia y el volante", columnas: ["CEDULA", "NOMBRE", "VOLANTE", "TRANSFERENCIA", "DIFERENCIA"], filas: xs.slice(1).map((e) => ({ CEDULA: e.cedula, NOMBRE: e.nombre, VOLANTE: Math.round(e.salario / 2), TRANSFERENCIA: Math.round(e.salario / 2) - 300, DIFERENCIA: 300 })) },
    ];
  },
  // ---------------------------------------------------------------- cesantías
  async consultarCesantias(a: number, u: number): Promise<IResultadoFondoCesantias> {
    if (!modoDemo()) return api.consultarCesantias(a, u);
    return fondoDemo(a, u);
  },
  async generarCesantias(a: number, m: number, u: number): Promise<IResultadoFondoCesantias> {
    if (!modoDemo()) return api.generarCesantias(a, m, u);
    if (!cesantiasCerradas.has(a)) cesantiasGeneradas.set(`${a}-${u}`, true);
    return fondoDemo(a, u);
  },
  async archivoCesantias(a: number, u: number): Promise<IArchivoPlano> {
    if (!modoDemo()) return api.archivoCesantias(a, u);
    const texto = fondoDemo(a, u).lineas.map((l) => `${l.tipoDocumento}${l.cedula}${l.nombre.toUpperCase()}${l.salario}${l.aporte}${l.fondo}`).join("\r\n");
    return { nombre: "archivo_cesantias.txt", base64: base64(texto) };
  },
  async cerrarCesantias(a: number): Promise<number> {
    let filas: number;
    if (!modoDemo()) filas = await api.cerrarCesantias(a);
    else {
      filas = cesantiasCerradas.has(a) ? 0 : [...cesantiasGeneradas.keys()].filter((k) => k.startsWith(`${a}-`)).length;
      if (filas) cesantiasCerradas = new Set([...cesantiasCerradas, a]);
    }
    if (!filas) throw new ServerApiError({ message: "No hay registros pendientes de cierre", status: 409 });
    return filas;
  },
};
