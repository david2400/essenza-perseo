"use server";

import { handleError } from "@/server/lib/handlers";
import type { ActionResult } from "@/server/lib/types/action.type";
import { parametroRetencionRepository } from "./repository";
import type { IParametrosRetencion } from "./types";

export async function guardarParametrosRetencionAction(p: IParametrosRetencion): Promise<ActionResult<IParametrosRetencion>> {
  try {
    return { success: true, data: await parametroRetencionRepository.guardar(p) };
  } catch (error) {
    return handleError(error);
  }
}
