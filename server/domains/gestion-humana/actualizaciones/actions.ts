"use server";

import { handleError } from "@/server/lib/handlers";
import type { ActionResult } from "@/server/lib/types/action.type";
import { actualizacionRepository } from "./repository";
import type { IActualizacion } from "./types";

export async function resolverActualizacionAction(id: number, aprobar: boolean): Promise<ActionResult<IActualizacion>> {
  try {
    return { success: true, data: await actualizacionRepository.resolver(id, aprobar) };
  } catch (error) {
    return handleError(error);
  }
}
