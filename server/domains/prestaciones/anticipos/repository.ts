import "server-only";

import { ACTIVOS } from "@/server/demo/base";
import { CESANTIAS } from "@/server/demo/prestaciones";
import { modoDemo } from "@/server/lib/fuente-datos";
import { ServerApiError } from "@/server/lib/types";
import { anticipoPerseo } from "./perseo";
import type { IAnticipoCesantias, ICotizacionAnticipo, IMotivoAnticipo, INuevoAnticipo } from "./types";
import { ahoraColombia } from "@/components/perseo/formato";

/** Anticipos de cesantías por funcionario. En modo demo se liquidan sobre las cesantías ficticias. */
const MOTIVOS: IMotivoAnticipo[] = [
  { id: 1, nombre: "Vivienda - compra", contrapartida: false },
  { id: 2, nombre: "Vivienda - mejoras", contrapartida: false },
  { id: 3, nombre: "Educación", contrapartida: false },
  { id: 4, nombre: "Crédito de vivienda Comfenalco", contrapartida: true },
];
const anticipos = new Map<number, IAnticipoCesantias[]>();
let sig = 500;

function cotizacionDemo(empleadoId: number): ICotizacionAnticipo {
  const c = CESANTIAS.find((x) => x.empleadoId === empleadoId);
  if (!c) throw new ServerApiError({ message: "El empleado no tiene cesantías para liquidar al 2026-12-15", status: 400 });
  const usados = (anticipos.get(empleadoId) ?? []).reduce((s, a) => ({ c: s.c + a.cesantiasPagadas, i: s.i + a.interesesPagados }), { c: 0, i: 0 });
  return {
    corte: "2026-12-15",
    baseSalario: "SF",
    desde: c.desde,
    hasta: "2026-12-15",
    salarioBase: c.salarioBase,
    dias: c.dias,
    diasSancion: 0,
    cesantiasPeriodo: c.cesantias,
    interesesPeriodo: c.intereses,
    cesantiasDisponible: Math.max(0, c.cesantias - usados.c),
    interesesDisponible: Math.max(0, c.intereses - usados.i),
    cesantiasAnterior: usados.c ? Math.max(0, c.cesantias - usados.c) : 0,
    interesesAnterior: usados.c ? Math.max(0, c.intereses - usados.i) : 0,
  };
}

export const anticipoRepository = {
  async motivos(): Promise<IMotivoAnticipo[]> {
    if (!modoDemo()) return anticipoPerseo.motivos();
    return MOTIVOS;
  },
  async cotizacion(empleadoId: number): Promise<ICotizacionAnticipo> {
    if (!modoDemo()) return anticipoPerseo.cotizacion(empleadoId);
    return cotizacionDemo(empleadoId);
  },
  async anticipos(empleadoId: number): Promise<IAnticipoCesantias[]> {
    if (!modoDemo()) return anticipoPerseo.anticipos(empleadoId);
    return anticipos.get(empleadoId) ?? [];
  },
  async registrar(empleadoId: number, a: INuevoAnticipo): Promise<number> {
    if (!modoDemo()) return anticipoPerseo.registrar(empleadoId, a);
    if (!a.motivoId || !a.fechaSolicitud || !a.fechaPago) throw new ServerApiError({ message: "Debe indicar el motivo, la fecha de solicitud y la fecha de pago", status: 400 });
    if (a.cesantias < 0 || a.intereses < 0) throw new ServerApiError({ message: "Los valores no pueden ser negativos", status: 400 });
    const q = cotizacionDemo(empleadoId);
    if (a.cesantias > q.cesantiasDisponible || a.intereses > q.interesesDisponible) throw new ServerApiError({ message: "El valor a retirar supera las cesantías o intereses disponibles", status: 400 });
    const nuevo: IAnticipoCesantias = {
      id: sig++,
      fechaSolicitud: a.fechaSolicitud,
      desde: q.desde,
      hasta: q.hasta,
      motivo: a.motivoId,
      salarioBase: q.salarioBase,
      dias: q.dias,
      cesantias: q.cesantiasPeriodo,
      intereses: q.interesesPeriodo,
      cesantiasPagadas: a.cesantias,
      interesesPagados: a.intereses,
      observacion: a.observacion,
      creadoEn: ahoraColombia(),
      creadoPor: "demo",
    };
    anticipos.set(empleadoId, [nuevo, ...(anticipos.get(empleadoId) ?? [])]);
    return nuevo.id;
  },
  async memorando(empleadoId: number, motivo: string, valor: number): Promise<Record<string, string>> {
    if (!modoDemo()) return anticipoPerseo.memorando(empleadoId, motivo, valor);
    const e = ACTIVOS.find((x) => x.id === empleadoId);
    return { nombre: e?.nombre ?? "", cedula: e?.cedula ?? "", motivo, "valor-retiro": String(valor), centro: e?.centro ?? "", "sub-centro": e?.subcentro ?? "", area: e?.area ?? "", texto1: e?.sexo === "F" ? "la señora" : "el señor", texto2: e?.sexo === "F" ? "La funcionaria" : "El funcionario" };
  },
  async impresion(empleadoId: number, controlId: number): Promise<Record<string, string>> {
    if (!modoDemo()) return anticipoPerseo.impresion(empleadoId, controlId);
    const a = (anticipos.get(empleadoId) ?? []).find((x) => x.id === controlId);
    if (!a) throw new ServerApiError({ message: "Anticipo no encontrado", status: 404 });
    const e = ACTIVOS.find((x) => x.id === empleadoId);
    return { nombre: e?.nombre ?? "", cedula: e?.cedula ?? "", "fecha-solicitud": a.fechaSolicitud, desde: a.desde, hasta: a.hasta, "salario-base": String(a.salarioBase), dias: String(a.dias), cesantias: String(a.cesantiasPagadas), intereses: String(a.interesesPagados) };
  },
  async anular(empleadoId: number, controlId: number): Promise<void> {
    if (!modoDemo()) return anticipoPerseo.anular(empleadoId, controlId);
    const xs = anticipos.get(empleadoId) ?? [];
    if (!xs.some((a) => a.id === controlId)) throw new ServerApiError({ message: "Anticipo no encontrado", status: 404 });
    anticipos.set(empleadoId, xs.filter((a) => a.id !== controlId));
  },
};
