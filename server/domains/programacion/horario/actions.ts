"use server";

import { handleError } from "@/server/lib/handlers";
import type { ActionResult } from "@/server/lib/types/action.type";
import { horarioRepository } from "./repository";
import type { IConsolidadoHoras } from "./types";

// La edición de turnos todavía no tiene endpoint en perseo_java.
export async function recalcularHorasAction(anio: number, mes: number): Promise<ActionResult<IConsolidadoHoras>> {
  try {
    return { success: true, data: await horarioRepository.recalcularHoras(anio, mes) };
  } catch (error) {
    return handleError(error);
  }
}
