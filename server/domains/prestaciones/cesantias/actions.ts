"use server";

import { handleError } from "@/server/lib/handlers";
import type { ActionResult } from "@/server/lib/types/action.type";
import { cesantiaRepository } from "./repository";
import type { IUnidadLiquidaCesantias } from "./types";

export async function unidadesCesantiasAction(): Promise<ActionResult<IUnidadLiquidaCesantias[]>> {
  try {
    return { success: true, data: await cesantiaRepository.unidades() };
  } catch (error) {
    return handleError(error);
  }
}

export async function guardarUnidadesCesantiasAction(ids: number[]): Promise<ActionResult<IUnidadLiquidaCesantias[]>> {
  try {
    return { success: true, data: await cesantiaRepository.guardarUnidades(ids) };
  } catch (error) {
    return handleError(error);
  }
}

export async function generarCesantiasAction(anio: number): Promise<ActionResult<{ anio: number; funcionarios: number }>> {
  try {
    return { success: true, data: await cesantiaRepository.generar(anio) };
  } catch (error) {
    return handleError(error);
  }
}
