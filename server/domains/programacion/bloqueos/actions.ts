"use server";

import { handleError } from "@/server/lib/handlers";
import type { ActionResult } from "@/server/lib/types/action.type";
import { bloqueoRepository } from "./repository";
import type { IBloqueo, INuevoBloqueo } from "./types";

export async function alternarBloqueoAction(id: number): Promise<ActionResult<IBloqueo>> {
  try {
    return { success: true, data: await bloqueoRepository.alternar(id) };
  } catch (error) {
    return handleError(error);
  }
}

export async function guardarBloqueoAction(b: INuevoBloqueo): Promise<ActionResult<IBloqueo[]>> {
  try {
    return { success: true, data: await bloqueoRepository.guardar(b) };
  } catch (error) {
    return handleError(error);
  }
}
