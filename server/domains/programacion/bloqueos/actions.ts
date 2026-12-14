"use server";

import { handleError } from "@/server/lib/handlers";
import type { ActionResult } from "@/server/lib/types/action.type";
import { bloqueoRepository } from "./repository";
import type { IBloqueo, IProgramador } from "./types";

export async function alternarBloqueoAction(id: number): Promise<ActionResult<IBloqueo>> {
  try {
    return { success: true, data: await bloqueoRepository.alternar(id) };
  } catch (error) {
    return handleError(error);
  }
}

export async function reasignarProgramadorAction(empleadoId: number, programador: string): Promise<ActionResult<IProgramador>> {
  try {
    return { success: true, data: await bloqueoRepository.reasignar(empleadoId, programador) };
  } catch (error) {
    return handleError(error);
  }
}
