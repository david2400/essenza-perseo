"use server";

import { handleError } from "@/server/lib/handlers";
import type { ActionResult } from "@/server/lib/types/action.type";
import { embargoPlanoRepository } from "./repository";
import type { IPlanoEmbargos } from "./types";

export async function planoEmbargosAction(anio: number, mes: number): Promise<ActionResult<IPlanoEmbargos>> {
  try {
    return { success: true, data: await embargoPlanoRepository.plano(anio, mes) };
  } catch (error) {
    return handleError(error);
  }
}
