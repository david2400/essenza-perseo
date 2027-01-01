import "server-only";

import { perseoFetch } from "@/server/lib/server-fetch";
import { txt, type Dto } from "@/server/lib/perseo-catalogos";
import { ServerApiError } from "@/server/lib/types";
import type { IContratoSaldo, IIndemnizacion, IMovimientoPrestacion, IMovimientoSaldo, IPrimaLiquidada, ISaldoCesantias, ISaldoVacaciones } from "./types";

const B = "/payroll/benefits";
const n = (v: unknown) => Number(v ?? 0);
const id = (v: unknown) => (v === null || v === undefined ? null : Number(v));
/** Los GET de un saldo que aún no existe responden 404: se muestran como "sin saldo". */
async function opcional<T>(fn: () => Promise<T>): Promise<T | null> {
  try {
    return await fn();
  } catch (e) {
    if (e instanceof ServerApiError && e.status === 404) return null;
    throw e;
  }
}

const aPrima = (d: Dto): IPrimaLiquidada => ({
  id: n(d.id),
  anio: n(d.year),
  semestre: n(d.semester),
  desde: txt(d.period_start_date),
  hasta: txt(d.period_end_date),
  basePromedio: n(d.average_base),
  dias: n(d.days_worked),
  valor: n(d.value),
  referencia: txt(d.calculation_reference),
  liquidadaEn: txt(d.settled_at),
});
const aCesantias = (d: Dto): ISaldoCesantias => ({
  id: n(d.id),
  anio: n(d.year),
  cesantias: n(d.accumulated_severance),
  intereses: n(d.accumulated_interest),
  estado: txt(d.status),
  ultimoPeriodoId: id(d.last_accrual_payroll_period_id),
  liquidadoEn: txt(d.settled_at),
  cesantiasLiquidadas: n(d.settled_severance_amount),
  interesesLiquidados: n(d.settled_interest_amount),
});
const aVacaciones = (d: Dto): ISaldoVacaciones => ({ id: n(d.id), diasCausados: n(d.accrued_days), ultimoPeriodoId: id(d.last_accrual_payroll_period_id) });
const aIndemnizacion = (d: Dto): IIndemnizacion => ({
  id: n(d.id),
  fechaRetiro: txt(d.termination_date),
  motivo: txt(d.termination_reason),
  dias: n(d.indemnified_days),
  valor: n(d.value),
  referencia: txt(d.calculation_reference),
  liquidadaEn: txt(d.settled_at),
});
const aMovimiento = (d: Dto): IMovimientoSaldo => ({
  id: n(d.id),
  periodoId: id(d.payroll_period_id),
  tipo: txt(d.type),
  dias: d.days === undefined || d.days === null ? null : n(d.days),
  valor: n(d.amount),
  desde: txt(d.start_date),
  hasta: txt(d.end_date),
  nota: txt(d.note),
  referencia: txt(d.calculation_reference),
  fecha: txt(d.occurred_at),
});

export const saldosPerseo = {
  async movimientos(empleadoId: number): Promise<IMovimientoPrestacion[]> {
    return (await perseoFetch.get<Dto[]>(`/payroll/social-benefits/employees/${empleadoId}/entries`)).map((d) => ({
      asentado: d.source === "POSTED",
      codigo: n(d.concept_legacy_id),
      concepto: txt(d.concept),
      clase: txt(d.settlement_class),
      anio: n(d.year),
      mes: n(d.month),
      desde: txt(d.period_start),
      hasta: txt(d.period_end),
      dias: n(d.quantity),
      devengado: n(d.earned),
      deducido: n(d.deducted),
    }));
  },
  async contrato(empleadoId: number): Promise<IContratoSaldo> {
    const c = await perseoFetch.get<Dto>(`/payroll/contracts/employee/${empleadoId}/active`);
    return { id: n(c.id), inicio: txt(c.start_date) };
  },
  async primas(contratoId: number): Promise<IPrimaLiquidada[]> {
    return (await perseoFetch.get<Dto[]>(`${B}/premium/${contratoId}`)).map(aPrima);
  },
  async liquidarPrima(contratoId: number, anio: number, semestre: number): Promise<IPrimaLiquidada> {
    return aPrima(await perseoFetch.post<Dto>(`${B}/premium/${contratoId}/settle`, { year: anio, semester: semestre }));
  },
  async liquidarPrimaRetiro(contratoId: number): Promise<IPrimaLiquidada> {
    return aPrima(await perseoFetch.post<Dto>(`${B}/premium/${contratoId}/settle-on-termination`));
  },
  async cesantias(contratoId: number): Promise<ISaldoCesantias[]> {
    return (await perseoFetch.get<Dto[]>(`${B}/severance/${contratoId}`)).map(aCesantias);
  },
  async movimientosCesantias(saldoId: number): Promise<IMovimientoSaldo[]> {
    return (await perseoFetch.get<Dto[]>(`${B}/severance/balances/${saldoId}/movements`)).map(aMovimiento);
  },
  async consolidarCesantias(contratoId: number, anio: number, fecha: string): Promise<ISaldoCesantias> {
    return aCesantias(await perseoFetch.post<Dto>(`${B}/severance/${contratoId}/consolidate?year=${anio}`, { consolidation_date: fecha }));
  },
  async liquidarCesantiasRetiro(contratoId: number, anio: number, fecha: string): Promise<ISaldoCesantias> {
    return aCesantias(await perseoFetch.post<Dto>(`${B}/severance/${contratoId}/settle-termination?year=${anio}`, { termination_date: fecha }));
  },
  async vacaciones(contratoId: number): Promise<ISaldoVacaciones | null> {
    return opcional(async () => aVacaciones(await perseoFetch.get<Dto>(`${B}/vacation/${contratoId}`)));
  },
  async movimientosVacaciones(saldoId: number): Promise<IMovimientoSaldo[]> {
    return (await perseoFetch.get<Dto[]>(`${B}/vacation/balances/${saldoId}/movements`)).map(aMovimiento);
  },
  async disfrute(contratoId: number, desde: string, hasta: string, dias: number): Promise<ISaldoVacaciones> {
    return aVacaciones(await perseoFetch.post<Dto>(`${B}/vacation/${contratoId}/enjoyment`, { start_date: desde, end_date: hasta, days: dias }));
  },
  async compensacion(contratoId: number, dias: number): Promise<ISaldoVacaciones> {
    return aVacaciones(await perseoFetch.post<Dto>(`${B}/vacation/${contratoId}/compensation`, { days: dias }));
  },
  async indemnizacion(contratoId: number): Promise<IIndemnizacion | null> {
    return opcional(async () => {
      const r = await perseoFetch.get<Dto | undefined>(`${B}/termination-indemnity/${contratoId}`);
      return r ? aIndemnizacion(r) : null;
    });
  },
  async liquidarIndemnizacion(contratoId: number): Promise<IIndemnizacion> {
    return aIndemnizacion(await perseoFetch.post<Dto>(`${B}/termination-indemnity/${contratoId}/settle`));
  },
};
