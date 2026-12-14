"use server";

import { handleError } from "@/server/lib/handlers";
import type { ActionResult } from "@/server/lib/types/action.type";
import { borradorRepository } from "./repository";
import type { IBorradorPila, IRegistroAporte } from "./types";

export async function ajustarAporteAction(id: number, registro: IRegistroAporte): Promise<ActionResult<IBorradorPila>> {
  try {
    return { success: true, data: await borradorRepository.ajustar(id, registro) };
  } catch (error) {
    return handleError(error);
  }
}

export async function darVoBoBorradorAction(id: number): Promise<ActionResult<IBorradorPila>> {
  try {
    return { success: true, data: await borradorRepository.darVoBo(id) };
  } catch (error) {
    return handleError(error);
  }
}
