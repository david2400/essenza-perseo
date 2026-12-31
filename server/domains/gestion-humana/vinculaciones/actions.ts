"use server";

import { handleError } from "@/server/lib/handlers";
import type { ActionResult } from "@/server/lib/types/action.type";
import { vinculacionRepository } from "./repository";
import type { INuevaVinculacion, IVinculacion } from "./types";

export async function crearVinculacionAction(v: INuevaVinculacion): Promise<ActionResult<IVinculacion>> {
  try {
    return { success: true, data: await vinculacionRepository.crear(v) };
  } catch (error) {
    return handleError(error);
  }
}
export async function listarVinculacionesAction(propias: boolean): Promise<ActionResult<IVinculacion[]>> {
  try {
    return { success: true, data: await vinculacionRepository.list(propias) };
  } catch (error) {
    return handleError(error);
  }
}
