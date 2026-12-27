import "server-only";

import { perseoFetch } from "@/server/lib/server-fetch";
import { listaCruda, txt, type Dto } from "@/server/lib/perseo-catalogos";
import type { IConceptoPrestamo, IContratoPrestamo, IMovimientoPrestamo, INuevoPrestamo, IPrestamo } from "./types";

const P = "/payroll/loans";
const n = (v: unknown) => Number(v ?? 0);

const aPrestamo = (d: Dto): IPrestamo => ({
  id: n(d.id),
  contratoId: n(d.contract_id),
  empleadoId: n(d.employee_id),
  conceptoId: n(d.concept_id),
  total: n(d.total_amount),
  cuota: n(d.installment_amount),
  saldo: n(d.remaining_balance),
  estado: txt(d.status),
  abiertoEn: txt(d.opened_at),
  cerradoEn: txt(d.closed_at),
  motivo: txt(d.reason),
  ultimoPeriodoId: d.last_applied_payroll_period_id === null || d.last_applied_payroll_period_id === undefined ? null : n(d.last_applied_payroll_period_id),
});

export const prestamoPerseo = {
  async conceptos(): Promise<IConceptoPrestamo[]> {
    return (await listaCruda("/payroll/concepts"))
      .filter((c) => c.active !== false && c.type === "DEDUCCION")
      .map((c) => ({ id: n(c.id), codigo: txt(c.code), nombre: txt(c.name) }));
  },
  async contrato(empleadoId: number): Promise<IContratoPrestamo> {
    const c = await perseoFetch.get<Dto>(`/payroll/contracts/employee/${empleadoId}/active`);
    return { id: n(c.id), inicio: txt(c.start_date) };
  },
  async prestamos(contratoId: number): Promise<IPrestamo[]> {
    return (await perseoFetch.get<Dto[]>(`${P}/${contratoId}`)).map(aPrestamo);
  },
  async movimientos(prestamoId: number): Promise<IMovimientoPrestamo[]> {
    return (await perseoFetch.get<Dto[]>(`${P}/balances/${prestamoId}/movements`)).map((m) => ({
      id: n(m.id),
      prestamoId: n(m.loan_balance_id),
      periodoId: m.payroll_period_id === null || m.payroll_period_id === undefined ? null : n(m.payroll_period_id),
      tipo: txt(m.type),
      valor: n(m.amount),
      referencia: txt(m.calculation_reference),
      fecha: txt(m.occurred_at),
    }));
  },
  async abrir(contratoId: number, p: INuevoPrestamo): Promise<IPrestamo> {
    return aPrestamo(
      await perseoFetch.post<Dto>(`${P}/${contratoId}`, { concept_id: p.conceptoId, total_amount: p.total, installment_amount: p.cuota, opened_at: p.abiertoEn, reason: p.motivo.trim() || null }),
    );
  },
  async cancelar(prestamoId: number, fecha: string): Promise<IPrestamo> {
    return aPrestamo(await perseoFetch.post<Dto>(`${P}/balances/${prestamoId}/cancel`, { cancelled_at: fecha }));
  },
};
