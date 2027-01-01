import "server-only";

import { perseoFetch } from "@/server/lib/server-fetch";
import { txt, type Dto } from "@/server/lib/perseo-catalogos";
import type { IAnticipoCesantias, ICotizacionAnticipo, IMotivoAnticipo, INuevoAnticipo } from "./types";

/** Anticipos de cesantías contra `/api/payroll/severance-advances` (CesantiasYPrimas_controller del PHP). */
const P = "/payroll/severance-advances";
const n = (v: unknown) => Number(v ?? 0);

export const anticipoPerseo = {
  async motivos(): Promise<IMotivoAnticipo[]> {
    return (await perseoFetch.get<Dto[]>(`${P}/types`)).map((t) => ({ id: n(t.id), nombre: txt(t.name), contrapartida: t.has_counterpart === true }));
  },
  async cotizacion(empleadoId: number): Promise<ICotizacionAnticipo> {
    const q = await perseoFetch.get<Dto>(`${P}/${empleadoId}/quote`);
    return {
      corte: txt(q.cut_off_date),
      baseSalario: txt(q.salary_basis),
      desde: txt(q.from),
      hasta: txt(q.to),
      salarioBase: n(q.base_salary),
      dias: n(q.days),
      diasSancion: n(q.penalty_days),
      cesantiasPeriodo: n(q.severance),
      interesesPeriodo: n(q.interest),
      cesantiasDisponible: n(q.available_severance),
      interesesDisponible: n(q.available_interest),
      cesantiasAnterior: n(q.previous_severance),
      interesesAnterior: n(q.previous_interest),
    };
  },
  async anticipos(empleadoId: number): Promise<IAnticipoCesantias[]> {
    return (await perseoFetch.get<Dto[]>(`${P}/${empleadoId}`)).map((a) => ({
      id: n(a.id),
      fechaSolicitud: txt(a.requested_on),
      desde: txt(a.from),
      hasta: txt(a.to),
      motivo: n(a.reason),
      salarioBase: n(a.base_salary),
      dias: n(a.days),
      cesantias: n(a.severance),
      intereses: n(a.interest),
      cesantiasPagadas: n(a.severance_paid),
      interesesPagados: n(a.interest_paid),
      observacion: txt(a.observation),
      creadoEn: txt(a.added_at),
      creadoPor: txt(a.added_by),
    }));
  },
  async registrar(empleadoId: number, a: INuevoAnticipo): Promise<number> {
    const r = await perseoFetch.post<Dto>(`${P}/${empleadoId}`, {
      advance_type_id: a.motivoId,
      requested_on: a.fechaSolicitud,
      payment_date: a.fechaPago,
      severance: a.cesantias,
      interest: a.intereses,
      garnished_severance: a.embargoCesantias,
      garnished_interest: a.embargoIntereses,
      observation: a.observacion || null,
      memorandum: a.memorando || null,
    });
    return n(r.control_id);
  },
  /** Variables de la plantilla 8 (memorando); el HTML de la plantilla no está en perseo_java. */
  async memorando(empleadoId: number, motivo: string, valor: number): Promise<Record<string, string>> {
    const q = new URLSearchParams({ reason: motivo, value: String(valor) });
    return perseoFetch.get<Record<string, string>>(`${P}/${empleadoId}/memo?${q.toString()}`);
  },
  /** Variables de la plantilla 5 (liquidación del anticipo). */
  async impresion(empleadoId: number, controlId: number): Promise<Record<string, string>> {
    return perseoFetch.get<Record<string, string>>(`${P}/${empleadoId}/${controlId}/print`);
  },
  async anular(empleadoId: number, controlId: number): Promise<void> {
    await perseoFetch.delete(`${P}/${empleadoId}/${controlId}`);
  },
};
