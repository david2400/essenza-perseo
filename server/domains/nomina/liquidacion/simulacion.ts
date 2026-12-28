import "server-only";

import { EMPLEADOS } from "@/server/demo/base";
import { modoDemo } from "@/server/lib/fuente-datos";
import { perseoFetch } from "@/server/lib/server-fetch";
import { txt, type Dto } from "@/server/lib/perseo-catalogos";
import { ServerApiError } from "@/server/lib/types";
import { liquidar } from "./calculo";

/**
 * Simulación de liquidación (Liquidacion_controller::getSimulacion del PHP). No graba nada. Como el
 * PHP, solo calcula la indemnización suponiendo retiro sin justa causa; vacaciones, prima y cesantías no.
 */
export interface ISimulacionLiquidacion {
  empleadoId: number;
  cedula: string;
  nombre: string;
  contratoId: number | null;
  tipoContrato: string;
  tipoLiquidacion: string;
  jornada: string;
  horasLiquidacion: number | null;
  inicioContrato: string;
  finContrato: string | null;
  fechaSimulada: string;
  salario: number;
  ultimaNominaAsentada: string | null;
  diasPendientesNomina: number;
  diasLaborados360: number;
  /** false en obra o labor, aprendices y demás: se liquidan manualmente. */
  indemnizacionAplica: boolean;
  regimen: string;
  adicionales: number;
  diasIndemnizacion: number;
  valorIndemnizacion: number;
  referencia: string;
}

const n = (v: unknown) => Number(v ?? 0);
const f10 = (v: unknown) => (v ? txt(v).slice(0, 10) : null);

export async function simularLiquidacion(empleadoId: number, fecha: string): Promise<ISimulacionLiquidacion> {
  if (!empleadoId) throw new ServerApiError({ message: "Seleccione un empleado.", status: 400 });
  if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha)) throw new ServerApiError({ message: "Indique la fecha de la simulación.", status: 400 });
  if (modoDemo()) {
    const e = EMPLEADOS.find((x) => x.id === empleadoId && x.estado === "Activo");
    if (!e) throw new ServerApiError({ message: "Personal no activo en nómina", status: 404 });
    const l = liquidar({ salario: e.salario, fechaIngreso: e.fechaIngreso, fechaRetiro: fecha, tipoContrato: e.tipoContrato, justaCausa: false, indemnizacion: true, salarioVariable: 0 }).simulacion;
    const aplica = /indefinido|fijo/i.test(e.tipoContrato);
    return {
      empleadoId: e.id, cedula: e.cedula, nombre: e.nombre, contratoId: null, tipoContrato: e.tipoContrato, tipoLiquidacion: "Retiro sin justa causa", jornada: e.jornada,
      horasLiquidacion: null, inicioContrato: e.fechaIngreso, finContrato: e.fechaFinContrato, fechaSimulada: fecha, salario: e.salario, ultimaNominaAsentada: null,
      diasPendientesNomina: 0, diasLaborados360: l.dias, indemnizacionAplica: aplica, regimen: "Demo", adicionales: 0, diasIndemnizacion: 0,
      valorIndemnizacion: aplica ? l.indemnizacion : 0, referencia: "Cálculo de ejemplo (modo demo)",
    };
  }
  const r = await perseoFetch.get<Dto>(`/payroll/final-settlements/${empleadoId}/simulation`, { params: { date: fecha } });
  return {
    empleadoId: n(r.employee_id),
    cedula: txt(r.document_number).trim(),
    nombre: txt(r.full_name).trim(),
    contratoId: r.contract_id === null || r.contract_id === undefined ? null : n(r.contract_id),
    tipoContrato: txt(r.contract_type),
    tipoLiquidacion: txt(r.settlement_type),
    jornada: txt(r.work_schedule),
    horasLiquidacion: r.settlement_hours === null || r.settlement_hours === undefined ? null : n(r.settlement_hours),
    inicioContrato: f10(r.start_date) ?? "",
    finContrato: f10(r.end_date),
    fechaSimulada: f10(r.simulated_date) ?? fecha,
    salario: n(r.salary),
    ultimaNominaAsentada: f10(r.last_posted_payroll_end),
    diasPendientesNomina: n(r.pending_payroll_days),
    diasLaborados360: n(r.days_worked360),
    indemnizacionAplica: r.indemnity_supported === true,
    regimen: txt(r.regime),
    adicionales: n(r.additionals),
    diasIndemnizacion: n(r.indemnity_days),
    valorIndemnizacion: n(r.indemnity_value),
    referencia: txt(r.reference),
  };
}
