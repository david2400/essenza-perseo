"use server";

import { handleError } from "@/server/lib/handlers";
import type { ActionResult } from "@/server/lib/types/action.type";
import { cesantiaRepository } from "./repository";

export async function generarCesantiasAction(anio: number): Promise<ActionResult<{ anio: number; funcionarios: number }>> {
  try {
    return { success: true, data: await cesantiaRepository.generar(anio) };
  } catch (error) {
    return handleError(error);
  }
}
