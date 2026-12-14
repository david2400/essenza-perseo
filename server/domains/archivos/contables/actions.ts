"use server";

import { handleError } from "@/server/lib/handlers";
import type { ActionResult } from "@/server/lib/types/action.type";
import { contableRepository } from "./repository";
import type { IAccionContable, ILogContable } from "./types";

export async function ejecutarAccionContableAction(id: string): Promise<ActionResult<{ acciones: IAccionContable[]; log: ILogContable[] }>> {
  try {
    return { success: true, data: await contableRepository.ejecutar(id) };
  } catch (error) {
    return handleError(error);
  }
}

export async function pasarASiesaAction(): Promise<ActionResult<ILogContable[]>> {
  try {
    return { success: true, data: await contableRepository.pasarASiesa() };
  } catch (error) {
    return handleError(error);
  }
}
