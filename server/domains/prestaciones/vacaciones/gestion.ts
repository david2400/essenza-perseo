import "server-only";

import { ACTIVOS, UNIDADES } from "@/server/demo/base";
import { ESTADO_VACACIONES } from "@/server/demo/prestaciones";
import { modoDemo } from "@/server/lib/fuente-datos";
import { ServerApiError } from "@/server/lib/types";
import { vacacionPerseo as api } from "./perseo";
import type {
  ICandidatoReintegro,
  IFechaFinVacaciones,
  IFilaReporteAsentadas,
  IFilaReporteVacaciones,
  IFiltroPendientesVacaciones,
  IPendienteVacaciones,
  IProgramacionJefe,
  IReintegro,
  IVacacionAProgramar,
  IVacacionSinDisfrutar,
} from "./types";
import { ahoraColombia, hoyColombia } from "@/components/perseo/formato";

/** Gestión de vacaciones (Vacaciones_controller del PHP). En modo demo trabaja sobre el estado ficticio. */
const sumarDiasHabiles = (inicio: string, dias: number) => {
  const d = new Date(`${inicio}T12:00:00`);
  let n = 0;
  let cal = 0;
  while (n < dias) {
    const dow = d.getDay();
    if (dow !== 0 && dow !== 6) n++;
    if (n < dias) d.setDate(d.getDate() + 1);
    cal++;
  }
  return { fechaFin: d.toISOString().slice(0, 10), dias: cal };
};

let sig = 9000;
let programadas: IVacacionSinDisfrutar[] = [];
const programacionJefe: IProgramacionJefe["filas"] = [];

function cumple(valor: number, op: string | undefined, ref: number) {
  switch (op) {
    case "<":
      return valor < ref;
    case "<=":
      return valor <= ref;
    case ">":
      return valor > ref;
    case ">=":
      return valor >= ref;
    default:
      return valor === ref;
  }
}

export const vacacionGestionRepository = {
  async pendientes(f: IFiltroPendientesVacaciones): Promise<IPendienteVacaciones[]> {
    if (!modoDemo()) return api.pendientes(f);
    if (!f.hasta) throw new ServerApiError({ message: "Debe indicar la fecha hasta", status: 400 });
    const unidades = new Set(f.unidades.map((u) => UNIDADES[u - 1]));
    return ESTADO_VACACIONES.filter((v) => (f.empleadoId ? v.empleadoId === f.empleadoId : unidades.has(v.unidad as (typeof UNIDADES)[number])))
      .filter((v) => f.periodos == null || cumple(v.periodosPendientes, f.operador, f.periodos))
      .map((v) => ({
        estado: "A",
        empleadoId: v.empleadoId,
        cedula: v.cedula,
        nombre: v.nombre,
        unidad: v.unidad,
        area: v.area,
        cargo: v.cargo,
        inicioContrato: v.inicioContrato,
        inicioUltimoPeriodo: v.inicioPeriodo,
        finUltimoPeriodo: v.finPeriodo,
        diasPendientes: 0,
        periodos: v.periodosPendientes,
        dias: Math.max(0, Math.floor(v.periodosPendientes) * 15),
      }));
  },
  async fechaFin(empleadoId: number, inicio: string, dias: number): Promise<IFechaFinVacaciones> {
    if (!modoDemo()) return api.fechaFin(empleadoId, inicio, dias);
    return sumarDiasHabiles(inicio, dias);
  },
  async programadas(): Promise<IVacacionSinDisfrutar[]> {
    if (!modoDemo()) return api.programadas();
    return programadas;
  },
  async reintegros(): Promise<ICandidatoReintegro[]> {
    if (!modoDemo()) return api.reintegros();
    return programadas.filter((p) => p.tipo === "DAYS" && p.novedadId).map((p) => ({ novedadId: p.novedadId!, empleadoId: p.empleadoId, cedula: p.cedula, nombre: p.nombre, inicio: p.inicio, fin: p.fin, diasPagos: p.diasPagos }));
  },
  async grabarReintegros(items: IReintegro[]): Promise<string> {
    if (!modoDemo()) return api.grabarReintegros(items);
    programadas = programadas.map((p) => {
      const r = items.find((i) => i.novedadId === p.novedadId);
      return r ? { ...p, fin: r.fin, diasPagos: r.dias } : p;
    });
    return "Reintegro grabado correctamente";
  },
  async grabar(items: IVacacionAProgramar[]): Promise<string> {
    if (!modoDemo()) return api.grabar(items);
    if (items.length === 0) throw new ServerApiError({ message: "Debe seleccionar mínimo un registro", status: 400 });
    for (const i of items) {
      const e = ACTIVOS.find((x) => x.id === i.empleadoId)!;
      const v = ESTADO_VACACIONES.find((x) => x.empleadoId === i.empleadoId);
      const id = sig++;
      programadas = [
        ...programadas,
        { novedadId: id, empleadoId: e.id, nombre: e.nombre, cedula: e.cedula, inicio: i.inicio, fin: i.fin, diasPagos: i.dias, diasDisfrutados: 0, inicioPeriodo: v?.inicioPeriodo ?? "", finPeriodo: v?.finPeriodo ?? "", tipo: i.tipo, novedadVacacionId: id },
      ];
    }
    return "Vacaciones grabadas correctamente";
  },
  async anular(novedadId: number): Promise<string> {
    if (!modoDemo()) return api.anular(novedadId);
    programadas = programadas.filter((p) => p.novedadId !== novedadId);
    return "Vacaciones anuladas correctamente";
  },
  async reporte(empleadoId: number | null, tipoFecha: 1 | 2, desde: string, hasta: string): Promise<IFilaReporteVacaciones[]> {
    if (!modoDemo()) return api.reporte(empleadoId, tipoFecha, desde, hasta);
    return programadas
      .filter((p) => (!empleadoId || p.empleadoId === empleadoId) && (tipoFecha === 1 ? p.inicio : p.inicioPeriodo) >= desde && (tipoFecha === 1 ? p.inicio : p.inicioPeriodo) <= hasta)
      .map((p) => ({ cedula: p.cedula, vacacionId: p.novedadId, nombre: p.nombre, inicioPeriodo: p.inicioPeriodo, finPeriodo: p.finPeriodo, diasPendientes: 0, periodoModificado: "", dias: p.diasPagos, novedadVacacionId: p.novedadVacacionId, inicioDisfrute: p.inicio, finDisfrute: p.fin }));
  },
  async reporteAsentadas(desde: string, hasta: string, estados: string[], empleadoId: number | null): Promise<IFilaReporteAsentadas[]> {
    if (!modoDemo()) return api.reporteAsentadas(desde, hasta, estados, empleadoId);
    return [];
  },
  async programacionJefe(estado: string): Promise<IProgramacionJefe> {
    if (!modoDemo()) return api.programacionJefe(estado);
    const pendientes = ESTADO_VACACIONES.filter((v) => v.periodosPendientes > 0).slice(0, 20);
    const filas = estado === "P"
      ? pendientes.map((v) => ({ programacionId: 0, empleadoId: v.empleadoId, cedula: v.cedula, nombre: v.nombre, cargo: v.cargo, area: v.area, inicioContrato: v.inicioContrato, inicioPeriodo: v.inicioPeriodo, finPeriodo: v.finPeriodo, diasPendientes: v.diasPendientes, inicioUltimoDisfrute: "", finUltimoDisfrute: "", periodos: v.periodosPendientes, fechaInicio: "", estadoTexto: "Pendiente", estado: "P", creadoPor: "", creadoEn: "" }))
      : programacionJefe.filter((f) => f.estado === estado);
    return { alcance: "todo", estado, diasMinimos: 30, filas };
  },
  async grabarProgramacionJefe(items: { empleadoId: number; fechaInicio: string }[]): Promise<{ grabadas: number; errores: string[] }> {
    if (!modoDemo()) return api.grabarProgramacionJefe(items);
    const min = new Date(`${hoyColombia()}T00:00:00Z`);
    min.setUTCDate(min.getUTCDate() + 30);
    const errores: string[] = [];
    let grabadas = 0;
    for (const i of items) {
      const v = ESTADO_VACACIONES.find((x) => x.empleadoId === i.empleadoId);
      if (!v) continue;
      if (i.fechaInicio < min.toISOString().slice(0, 10)) {
        errores.push(`${v.nombre}: la fecha de inicio debe tener mínimo 30 días de anticipación`);
        continue;
      }
      programacionJefe.push({ programacionId: sig++, empleadoId: v.empleadoId, cedula: v.cedula, nombre: v.nombre, cargo: v.cargo, area: v.area, inicioContrato: v.inicioContrato, inicioPeriodo: v.inicioPeriodo, finPeriodo: v.finPeriodo, diasPendientes: v.diasPendientes, inicioUltimoDisfrute: "", finUltimoDisfrute: "", periodos: v.periodosPendientes, fechaInicio: i.fechaInicio, estadoTexto: "Programada", estado: "A", creadoPor: "demo", creadoEn: ahoraColombia() });
      grabadas++;
    }
    if (errores.length) throw new ServerApiError({ message: errores.join("\n"), status: 400 });
    return { grabadas, errores };
  },
  async inactivarProgramacionJefe(empleadoId: number, programacionId: number): Promise<void> {
    if (!modoDemo()) return api.inactivarProgramacionJefe(empleadoId, programacionId);
    const f = programacionJefe.find((x) => x.programacionId === programacionId && x.empleadoId === empleadoId);
    if (f) f.estado = "S";
  },
  async impresion(novedadVacacionId: number, plantilla: 1 | 3): Promise<Record<string, string>> {
    if (!modoDemo()) return api.impresion(novedadVacacionId, plantilla);
    const p = programadas.find((x) => x.novedadVacacionId === novedadVacacionId);
    if (!p) throw new ServerApiError({ message: "Vacaciones no encontradas", status: 404 });
    return { nombre: p.nombre, cedula: p.cedula, "fecha-inicio": p.inicio, "fecha-fin": p.fin, dias: String(p.diasPagos), "periodo-inicio": p.inicioPeriodo, "periodo-fin": p.finPeriodo, plantilla: String(plantilla) };
  },
};
