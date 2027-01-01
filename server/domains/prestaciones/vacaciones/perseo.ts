import "server-only";

import { perseoFetch } from "@/server/lib/server-fetch";
import { txt, type Dto } from "@/server/lib/perseo-catalogos";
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

/** Vacaciones contra `/api/payroll/vacations` (Vacaciones_controller del PHP). */
const P = "/payroll/vacations";
const n = (v: unknown) => Number(v ?? 0);
const nn = (v: unknown) => (v === null || v === undefined ? null : Number(v));
const qs = (o: Record<string, string | number | null | undefined | (string | number)[]>) => {
  const q = new URLSearchParams();
  for (const [k, v] of Object.entries(o)) {
    if (Array.isArray(v)) v.forEach((x) => q.append(k, String(x)));
    else if (v !== undefined && v !== null && v !== "") q.set(k, String(v));
  }
  return q.toString();
};
const msg = (r: Dto | null | undefined, defecto: string) => txt(r?.message) || defecto;

export const vacacionPerseo = {
  async pendientes(f: IFiltroPendientesVacaciones): Promise<IPendienteVacaciones[]> {
    const r = await perseoFetch.get<Dto[]>(`${P}/pending?${qs({ until: f.hasta, employee_id: f.empleadoId, business_unit_id: f.unidades, periods: f.periodos, operator: f.periodos != null ? f.operador : undefined })}`);
    return r.map((x) => ({
      estado: txt(x.status),
      empleadoId: n(x.employee_id),
      cedula: txt(x.document_number).trim(),
      nombre: txt(x.name).trim(),
      unidad: txt(x.business_unit),
      area: txt(x.area),
      cargo: txt(x.position),
      inicioContrato: txt(x.contract_start),
      inicioUltimoPeriodo: txt(x.last_period_start),
      finUltimoPeriodo: txt(x.last_period_end),
      diasPendientes: n(x.pending_days),
      periodos: n(x.periods),
      dias: n(x.days_to_enjoy),
    }));
  },
  async fechaFin(empleadoId: number, inicio: string, dias: number): Promise<IFechaFinVacaciones> {
    const r = await perseoFetch.get<Dto>(`${P}/end-date?${qs({ employee_id: empleadoId, start: inicio, days: dias })}`);
    return { fechaFin: txt(r.end_date), dias: n(r.days) };
  },
  async programadas(): Promise<IVacacionSinDisfrutar[]> {
    return (await perseoFetch.get<Dto[]>(`${P}/scheduled`)).map((x) => ({
      novedadId: nn(x.novelty_id),
      empleadoId: n(x.employee_id),
      nombre: txt(x.name).trim(),
      cedula: txt(x.document_number).trim(),
      inicio: txt(x.start),
      fin: txt(x.end),
      diasPagos: n(x.paid_days),
      diasDisfrutados: n(x.enjoyed_days),
      inicioPeriodo: txt(x.period_start),
      finPeriodo: txt(x.period_end),
      tipo: txt(x.type),
      novedadVacacionId: nn(x.novelty_vacation_id),
    }));
  },
  async reintegros(): Promise<ICandidatoReintegro[]> {
    return (await perseoFetch.get<Dto[]>(`${P}/returns`)).map((x) => ({
      novedadId: n(x.novelty_id),
      empleadoId: n(x.employee_id),
      cedula: txt(x.document_number).trim(),
      nombre: txt(x.name).trim(),
      inicio: txt(x.start),
      fin: txt(x.end),
      diasPagos: n(x.paid_days),
    }));
  },
  async grabarReintegros(items: IReintegro[]): Promise<string> {
    const r = await perseoFetch.post<Dto>(`${P}/returns`, items.map((i) => ({ employee_id: i.empleadoId, novelty_id: i.novedadId, start: i.inicio, end: i.fin, days: i.dias })));
    return msg(r, "Reintegro grabado");
  },
  async grabar(items: IVacacionAProgramar[]): Promise<string> {
    const r = await perseoFetch.post<Dto>(P, items.map((i) => ({ employee_id: i.empleadoId, type: i.tipo, start: i.inicio, end: i.fin, days: i.dias })));
    return msg(r, "Vacaciones grabadas");
  },
  async anular(novedadId: number): Promise<string> {
    return msg(await perseoFetch.post<Dto>(`${P}/novelties/${novedadId}/cancel`), "Vacaciones anuladas");
  },
  async reporte(empleadoId: number | null, tipoFecha: 1 | 2, desde: string, hasta: string): Promise<IFilaReporteVacaciones[]> {
    return (await perseoFetch.get<Dto[]>(`${P}/report?${qs({ employee_id: empleadoId, date_type: tipoFecha, from: desde, to: hasta })}`)).map((x) => ({
      cedula: txt(x.document_number).trim(),
      vacacionId: nn(x.vacation_taken_id),
      nombre: txt(x.name).trim(),
      inicioPeriodo: txt(x.period_start),
      finPeriodo: txt(x.period_end),
      diasPendientes: n(x.pending_days),
      periodoModificado: txt(x.modified_period),
      dias: n(x.days),
      novedadVacacionId: nn(x.novelty_vacation_id),
      inicioDisfrute: txt(x.novelty_start),
      finDisfrute: txt(x.novelty_end),
    }));
  },
  async reporteAsentadas(desde: string, hasta: string, estados: string[], empleadoId: number | null): Promise<IFilaReporteAsentadas[]> {
    return (await perseoFetch.get<Dto[]>(`${P}/report/posted?${qs({ from: desde, to: hasta, contract_status: estados.join(","), employee_id: empleadoId })}`)).map((x) => ({
      estado: txt(x.status),
      cedula: txt(x.document_number).trim(),
      nombre: txt(x.name).trim(),
      unidad: txt(x.business_unit),
      area: txt(x.area),
      novedadId: nn(x.novelty_id),
      inicio: txt(x.start),
      fin: txt(x.end),
      diasPendientes: n(x.pending_days),
      pagado: n(x.paid),
      inicioPeriodoPagado: txt(x.paid_period_start),
      finPeriodoPagado: txt(x.paid_period_end),
    }));
  },
  async programacionJefe(estado: string): Promise<IProgramacionJefe> {
    const r = await perseoFetch.get<Dto>(`${P}/supervisor-schedule?${qs({ status: estado })}`);
    return {
      alcance: txt(r.scope),
      estado: txt(r.status),
      diasMinimos: n(r.minimum_days),
      filas: ((r.rows ?? []) as Dto[]).map((x) => ({
        programacionId: n(x.schedule_id),
        empleadoId: n(x.employee_id),
        cedula: txt(x.document_number).trim(),
        nombre: txt(x.name).trim(),
        cargo: txt(x.position),
        area: txt(x.area),
        inicioContrato: txt(x.contract_start),
        inicioPeriodo: txt(x.period_start),
        finPeriodo: txt(x.period_end),
        diasPendientes: n(x.pending_days),
        inicioUltimoDisfrute: txt(x.novelty_start),
        finUltimoDisfrute: txt(x.novelty_end),
        periodos: n(x.periods),
        fechaInicio: txt(x.start_date),
        estadoTexto: txt(x.status_label),
        estado: txt(x.status),
        creadoPor: txt(x.added_by),
        creadoEn: txt(x.added_at),
      })),
    };
  },
  async grabarProgramacionJefe(items: { empleadoId: number; fechaInicio: string }[]): Promise<{ grabadas: number; errores: string[] }> {
    const r = await perseoFetch.post<Dto>(`${P}/supervisor-schedule`, items.map((i) => ({ employee_id: i.empleadoId, start_date: i.fechaInicio })));
    return { grabadas: n(r.saved), errores: ((r.errors ?? []) as unknown[]).map(txt) };
  },
  async inactivarProgramacionJefe(empleadoId: number, programacionId: number): Promise<void> {
    await perseoFetch.post(`${P}/supervisor-schedule/${empleadoId}/${programacionId}/inactivate`);
  },
  async impresion(novedadVacacionId: number, plantilla: 1 | 3): Promise<Record<string, string>> {
    return perseoFetch.get<Record<string, string>>(`${P}/print/${novedadVacacionId}?template=${plantilla}`);
  },
};
