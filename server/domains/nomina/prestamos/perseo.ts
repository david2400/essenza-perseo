import "server-only";

import { perseoFetch } from "@/server/lib/server-fetch";
import { ServerApiError } from "@/server/lib/types";
import { txt, type Dto } from "@/server/lib/perseo-catalogos";
import type { IPagoPrestamo, IPrestamoAnterior } from "./types";

const n = (v: unknown) => Number(v ?? 0);

export const prestamoPerseo = {
  async pagos(id: number): Promise<IPagoPrestamo[]> {
    return (await perseoFetch.get<Dto[]>(`/payroll/employee-novelties/${id}/payments`)).map((p) => ({
      anio: n(p.year),
      mes: n(p.month),
      periodo: n(p.period),
      clase: txt(p.settlement_class),
      fecha: txt(p.movement_date).slice(0, 10),
      valor: n(p.amount),
    }));
  },
  /** Préstamos activos del modelo de Periodos. Sin contrato activo no hay forma de consultarlos; sin permiso devuelve `null`. */
  async anteriores(empleadoId: number): Promise<IPrestamoAnterior[] | null> {
    let filas: Dto[];
    try {
      const contrato = await perseoFetch.get<Dto>(`/payroll/contracts/employee/${empleadoId}/active`);
      filas = await perseoFetch.get<Dto[]>(`/payroll/loans/${n(contrato.id)}`);
    } catch (e) {
      if (e instanceof ServerApiError && e.code === "EMPLOYEE_WITHOUT_ACTIVE_CONTRACT") return [];
      if (e instanceof ServerApiError && e.status === 403) return null;
      throw e;
    }
    return filas
      .filter((d) => d.status === "ACTIVO")
      .map((d) => ({
        id: n(d.id),
        conceptoId: n(d.concept_id),
        total: n(d.total_amount),
        cuota: n(d.installment_amount),
        saldo: n(d.remaining_balance),
        estado: txt(d.status),
        abiertoEn: txt(d.opened_at),
        motivo: txt(d.reason),
      }));
  },
  async anularAnterior(id: number, fecha: string): Promise<void> {
    await perseoFetch.post<Dto>(`/payroll/loans/balances/${id}/cancel`, { cancelled_at: fecha });
  },
};
