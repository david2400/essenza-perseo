"use server";

import { handleError } from "@/server/lib/handlers";
import type { ActionResult } from "@/server/lib/types/action.type";
import { creditoRepository as r } from "./repository";
import type { IAbonoCredito, IDetalleCreditoEstudio, IEstadoCreditoEmpleado, INuevoCreditoEstudio, IParametrosPlanCredito, IPlanCredito, IResultadoCredito } from "./types";

async function ejecutar<T>(fn: () => Promise<T>): Promise<ActionResult<T>> {
  try {
    return { success: true, data: await fn() };
  } catch (error) {
    return handleError(error);
  }
}

export async function estadoCreditoEmpleadoAction(empleadoId: number): Promise<ActionResult<IEstadoCreditoEmpleado>> {
  return ejecutar(() => r.estado(empleadoId));
}
export async function planCreditoAction(empleadoId: number, p: IParametrosPlanCredito): Promise<ActionResult<IPlanCredito>> {
  return ejecutar(() => r.plan(empleadoId, p));
}
export async function crearCreditoAction(c: INuevoCreditoEstudio): Promise<ActionResult<IResultadoCredito>> {
  return ejecutar(() => r.crear(c));
}
export async function detalleCreditoAction(creditoId: number): Promise<ActionResult<IDetalleCreditoEstudio>> {
  return ejecutar(() => r.detalle(creditoId));
}
export async function planAbonoCreditoAction(creditoId: number, a: IAbonoCredito): Promise<ActionResult<IPlanCredito>> {
  return ejecutar(() => r.planAbono(creditoId, a));
}
export async function abonarCreditoAction(creditoId: number, a: IAbonoCredito): Promise<ActionResult<IResultadoCredito>> {
  return ejecutar(() => r.abonar(creditoId, a));
}
export async function cancelarCreditoAction(creditoId: number): Promise<ActionResult<string>> {
  return ejecutar(() => r.cancelar(creditoId));
}
