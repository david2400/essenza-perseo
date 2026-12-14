"use server";

import { handleError } from "@/server/lib/handlers";
import type { ActionResult } from "@/server/lib/types/action.type";
import { transferenciaRepository } from "./repository";
import type { ITransferenciaBanco } from "./types";

export async function generarTransferenciaAction(banco: string): Promise<ActionResult<ITransferenciaBanco>> {
  try {
    return { success: true, data: await transferenciaRepository.generar(banco) };
  } catch (error) {
    return handleError(error);
  }
}
