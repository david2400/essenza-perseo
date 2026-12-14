"use server";

import { handleError } from "@/server/lib/handlers";
import type { ActionResult } from "@/server/lib/types/action.type";
import { primaRepository } from "./repository";

export async function generarPrimasAction(anio: number, semestre: number): Promise<ActionResult<{ anio: number; semestre: number; funcionarios: number }>> {
  try {
    return { success: true, data: await primaRepository.generar(anio, semestre) };
  } catch (error) {
    return handleError(error);
  }
}
