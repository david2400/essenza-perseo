"use server";

import { avanzarLiquidacionAction, detalleLiquidacionAction, simularLiquidacionAction, simularIndemnizacionAction } from "@/server/domains/nomina/liquidacion";
import type { ILiquidacion, ISimulacion, ISimulacionForm } from "@/server/domains/nomina/liquidacion";

export async function avanzarLiquidacionServerAction(contratoId: number) {
  return avanzarLiquidacionAction(contratoId);
}

export async function detalleLiquidacionServerAction(contratoId: number) {
  return detalleLiquidacionAction(contratoId);
}

export async function simularLiquidacionServerAction(f: ISimulacionForm) {
  return simularLiquidacionAction(f);
}
export async function simularIndemnizacionServerAction(empleadoId: number, fecha: string) {
  return simularIndemnizacionAction(empleadoId, fecha);
}
