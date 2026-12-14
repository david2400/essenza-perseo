"use server";

import { handleError } from "@/server/lib/handlers";
import type { ActionResult } from "@/server/lib/types/action.type";
import { voboRepository } from "./repository";
import type { ITotalVoBo } from "./types";

export async function darVoBoAction(empleadoIds: number[]): Promise<ActionResult<ITotalVoBo[]>> {
  try {
    return { success: true, data: await voboRepository.darVoBo(empleadoIds) };
  } catch (error) {
    return handleError(error);
  }
}
