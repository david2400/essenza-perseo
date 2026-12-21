"use server";

import {
  estadoCreditoEmpleadoAction,
  planCreditoAction,
  crearCreditoAction,
  detalleCreditoAction,
  planAbonoCreditoAction,
  abonarCreditoAction,
  cancelarCreditoAction,
} from "@/server/domains/nomina/creditos";
import type { IAbonoCredito, INuevoCreditoEstudio, IParametrosPlanCredito } from "@/server/domains/nomina/creditos";

export async function estadoCreditoEmpleadoServerAction(empleadoId: number) {
  return estadoCreditoEmpleadoAction(empleadoId);
}
export async function planCreditoServerAction(empleadoId: number, p: IParametrosPlanCredito) {
  return planCreditoAction(empleadoId, p);
}
export async function crearCreditoServerAction(c: INuevoCreditoEstudio) {
  return crearCreditoAction(c);
}
export async function detalleCreditoServerAction(creditoId: number) {
  return detalleCreditoAction(creditoId);
}
export async function planAbonoCreditoServerAction(creditoId: number, a: IAbonoCredito) {
  return planAbonoCreditoAction(creditoId, a);
}
export async function abonarCreditoServerAction(creditoId: number, a: IAbonoCredito) {
  return abonarCreditoAction(creditoId, a);
}
export async function cancelarCreditoServerAction(creditoId: number) {
  return cancelarCreditoAction(creditoId);
}
