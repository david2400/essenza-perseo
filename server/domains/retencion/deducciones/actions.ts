"use server";

import { handleError } from "@/server/lib/handlers";
import type { ActionResult } from "@/server/lib/types/action.type";
import { deduccionRepository } from "./repository";
import type { IDeduccionForm, IDeduccionFuncionario } from "./types";

export async function guardarDeduccionAction(f: IDeduccionForm): Promise<ActionResult<IDeduccionFuncionario>> {
  try {
    return { success: true, data: await deduccionRepository.guardar(f) };
  } catch (error) {
    return handleError(error);
  }
}

export async function resolverDeduccionAction(empleadoId: number, aprobar: boolean): Promise<ActionResult<IDeduccionFuncionario>> {
  try {
    return { success: true, data: await deduccionRepository.resolver(empleadoId, aprobar) };
  } catch (error) {
    return handleError(error);
  }
}
