"use server";

import { avanzarLiquidacionAction, indemnizacionLiquidacionAction, regenerarLiquidacionAction, detalleLiquidacionAction, simularLiquidacionAction, simularIndemnizacionAction } from "@/server/domains/nomina/liquidacion";
import type { IIndemnizacionForm, ILiquidacion, ISimulacion, ISimulacionForm } from "@/server/domains/nomina/liquidacion";

export async function avanzarLiquidacionServerAction(contratoId: number) {
  return avanzarLiquidacionAction(contratoId);
}

export async function regenerarLiquidacionServerAction(contratoId: number) {
  return regenerarLiquidacionAction(contratoId);
}

export async function indemnizacionLiquidacionServerAction(contratoId: number, f: IIndemnizacionForm) {
  return indemnizacionLiquidacionAction(contratoId, f);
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
