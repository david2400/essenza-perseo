"use server";

import { handleError } from "@/server/lib/handlers";
import type { ActionResult } from "@/server/lib/types/action.type";
import { vacacionRepository } from "./repository";
import type { IPeriodoVacaciones, IVacacionProgramada } from "./types";

export async function cambiarEstadoVacacionesAction(ids: number[], estado: "Asentada" | "Reintegrada"): Promise<ActionResult<IVacacionProgramada[]>> {
  try {
    return { success: true, data: await vacacionRepository.cambiarEstado(ids, estado) };
  } catch (error) {
    return handleError(error);
  }
}

export async function historialVacacionesAction(empleadoId: number): Promise<ActionResult<IPeriodoVacaciones[]>> {
  try {
    return { success: true, data: await vacacionRepository.historial(empleadoId) };
  } catch (error) {
    return handleError(error);
  }
}
