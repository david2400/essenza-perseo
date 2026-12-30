"use server";

import { simularLiquidacion, type ISimulacionLiquidacion } from "./simulacion";

import { handleError } from "@/server/lib/handlers";
import type { ActionResult } from "@/server/lib/types/action.type";
import { liquidacionRepository } from "./repository";
import type { IIndemnizacionForm, ILiquidacion, ISimulacion, ISimulacionForm } from "./types";

export async function avanzarLiquidacionAction(contratoId: number): Promise<ActionResult<ILiquidacion>> {
  try {
    return { success: true, data: await liquidacionRepository.avanzar(contratoId) };
  } catch (error) {
    return handleError(error);
  }
}

export async function regenerarLiquidacionAction(contratoId: number): Promise<ActionResult<ILiquidacion>> {
  try {
    return { success: true, data: await liquidacionRepository.regenerar(contratoId) };
  } catch (error) {
    return handleError(error);
  }
}

export async function indemnizacionLiquidacionAction(contratoId: number, f: IIndemnizacionForm): Promise<ActionResult<ILiquidacion>> {
  try {
    return { success: true, data: await liquidacionRepository.indemnizacion(contratoId, f) };
  } catch (error) {
    return handleError(error);
  }
}

export async function detalleLiquidacionAction(contratoId: number): Promise<ActionResult<ILiquidacion>> {
  try {
    return { success: true, data: await liquidacionRepository.detalle(contratoId) };
  } catch (error) {
    return handleError(error);
  }
}

export async function simularLiquidacionAction(f: ISimulacionForm): Promise<ActionResult<ISimulacion>> {
  try {
    return { success: true, data: await liquidacionRepository.simular(f) };
  } catch (error) {
    return handleError(error);
  }
}

export async function simularIndemnizacionAction(empleadoId: number, fecha: string): Promise<ActionResult<ISimulacionLiquidacion>> {
  try {
    return { success: true, data: await simularLiquidacion(empleadoId, fecha) };
  } catch (error) {
    return handleError(error);
  }
}
