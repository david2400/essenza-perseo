import "server-only";

import { perseoFetch } from "@/server/lib/server-fetch";
import { txt, type Dto } from "@/server/lib/perseo-catalogos";
import type {
  IAbonoCredito,
  ICuotaManual,
  IDetalleCreditoEstudio,
  IEstadoCreditoEmpleado,
  INuevoCreditoEstudio,
  IParametrosPlanCredito,
  IPlanCredito,
  IResultadoCredito,
  ITipoCreditoEstudio,
} from "./types";

/** Créditos de estudio contra `/api/payroll/study-credits` (CreditoEstudio_controller del PHP). */
const P = "/payroll/study-credits";
const n = (v: unknown) => Number(v ?? 0);
const nn = (v: unknown) => (v === null || v === undefined ? null : Number(v));

const aDtoManuales = (xs: ICuotaManual[]) => xs.map((c) => ({ kind: c.clase, date: c.fecha, amount: c.valor }));
const aDtoPlan = (empleadoId: number, p: IParametrosPlanCredito) => ({
  employee_id: empleadoId,
  modality: p.modalidad,
  value: p.valor,
  salary_installments: p.modalidad === "P" ? 0 : p.cuotasSalario,
  premium_installments: p.modalidad === "S" ? 0 : p.cuotasPrima,
  premium1: p.modalidad === "S" ? 0 : p.prima1,
  premium2: p.modalidad === "S" ? 0 : p.prima2,
  installment_type: p.tipoCuota,
  installments: p.tipoCuota === "V" ? aDtoManuales(p.cuotasManuales) : [],
});
const aDtoAbono = (a: IAbonoCredito) => ({
  amount: a.valor,
  payment_date: a.fecha,
  observation: a.observacion,
  voucher_number: a.comprobante,
  modality: a.modalidad,
  salary_installments: a.cuotasSalario,
  installment_type: a.tipoCuota,
  installments: a.tipoCuota === "V" ? aDtoManuales(a.cuotasManuales) : [],
});

function aPlan(p: Dto | null | undefined): IPlanCredito | null {
  if (!p) return null;
  return {
    ultimaNomina: txt(p.last_payroll),
    proximaNomina: txt(p.next_payroll),
    valor: n(p.value),
    abonoCapital: n(p.payment_principal),
    abonoInteres: n(p.payment_interest),
    cuotas: ((p.installments ?? []) as Dto[]).map((c) => ({ numero: n(c.number), clase: txt(c.kind), fecha: txt(c.date), valor: n(c.amount), interes: n(c.interest), saldo: n(c.remaining) })),
  };
}
const aResultado = (r: Dto): IResultadoCredito => ({ creditoId: n(r.credit_id), plan: aPlan(r.plan as Dto), novedades: n(r.novelties), mensaje: txt(r.message) });

export const creditoPerseo = {
  async tipos(): Promise<ITipoCreditoEstudio[]> {
    return (await perseoFetch.get<Dto[]>(`${P}/types`)).map((t) => ({ codigo: String(t.legacy_id ?? t.id), descripcion: txt(t.description) }));
  },
  async estado(empleadoId: number): Promise<IEstadoCreditoEmpleado> {
    const e = await perseoFetch.get<Dto>(`${P}/employees/${empleadoId}`);
    return {
      empleadoId,
      cedula: txt(e.document_number).trim(),
      nombre: txt(e.full_name).trim(),
      tipoContrato: txt(e.contract_type),
      jornada: txt(e.work_schedule),
      inicioContrato: txt(e.contract_start),
      finContrato: txt(e.contract_end),
      salario: n(e.salary),
      capacidadPago: n(e.payment_capacity),
      salarioMinimo: n(e.minimum_wage),
      frecuenciaPago: n(e.payment_frequency),
      ultimaNomina: txt(e.last_payroll),
      proximaNomina: txt(e.next_payroll),
      creditos: ((e.active_credits ?? []) as Dto[]).map((c) => ({
        creditoId: n(c.credit_id),
        tipo: txt(c.credit_type),
        beneficiario: txt(c.beneficiary_type),
        modalidad: txt(c.modality),
        cuotasSalario: nn(c.salary_installments),
        saldo: n(c.balance),
        cuotasPrima: nn(c.premium_installments),
        fechaSolicitud: txt(c.request_date),
        tipoCuota: txt(c.installment_type),
        prima1: n(c.premium1),
        prima2: n(c.premium2),
        descontadoNomina: n(c.deducted_in_payroll),
        abonosTesoreria: n(c.treasury_payments),
        cuotasSalarioPagadas: n(c.paid_salary_installments),
        ultimoPago: txt(c.last_payment),
        cancelable: c.cancellable === true,
      })),
    };
  },
  async plan(empleadoId: number, p: IParametrosPlanCredito): Promise<IPlanCredito> {
    return aPlan(await perseoFetch.post<Dto>(`${P}/plan`, aDtoPlan(empleadoId, p)))!;
  },
  async crear(c: INuevoCreditoEstudio): Promise<IResultadoCredito> {
    return aResultado(await perseoFetch.post<Dto>(P, { employee_id: c.empleadoId, credit_type: c.tipo, beneficiary_type: c.beneficiario, request_date: c.fechaSolicitud, plan: aDtoPlan(c.empleadoId, c.plan) }));
  },
  async detalle(creditoId: number): Promise<IDetalleCreditoEstudio> {
    const d = await perseoFetch.get<Dto>(`${P}/${creditoId}`);
    return {
      creditoId: n(d.credit_id),
      empleadoId: n(d.employee_id),
      tipo: txt(d.credit_type),
      beneficiario: txt(d.beneficiary_type),
      modalidad: txt(d.modality),
      valor: n(d.value),
      cuotasSalario: nn(d.salary_installments),
      cuotasPrima: nn(d.premium_installments),
      fechaSolicitud: txt(d.request_date),
      estado: txt(d.status),
      cuotas: ((d.installments ?? []) as Dto[]).map((c) => ({ novedadId: n(c.novelty_id), concepto: nn(c.concept_legacy_id), aplicaEn: txt(c.applies_in), fecha: txt(c.date), valor: n(c.value), saldo: n(c.balance), estado: txt(c.status) })),
      abonos: ((d.payments ?? []) as Dto[]).map((a) => ({ fecha: txt(a.payment_date), valor: n(a.amount), interes: n(a.interest), total: n(a.total) })),
      saldoPendiente: n(d.pending_balance),
    };
  },
  async planAbono(creditoId: number, a: IAbonoCredito): Promise<IPlanCredito> {
    return aPlan(await perseoFetch.post<Dto>(`${P}/${creditoId}/payments/plan`, aDtoAbono(a)))!;
  },
  async abonar(creditoId: number, a: IAbonoCredito): Promise<IResultadoCredito> {
    return aResultado(await perseoFetch.post<Dto>(`${P}/${creditoId}/payments`, aDtoAbono(a)));
  },
  async cancelar(creditoId: number): Promise<string> {
    const r = await perseoFetch.post<Record<string, string>>(`${P}/${creditoId}/cancel`);
    return Object.values(r ?? {}).join(" ") || "Crédito cancelado.";
  },
};
