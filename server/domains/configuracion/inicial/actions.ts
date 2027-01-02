"use server";

import { handleError } from "@/server/lib/handlers";
import type { ActionResult } from "@/server/lib/types/action.type";
import { inicialRepository } from "./repository";
import type { ICopiaInicial } from "./types";

export async function copiarConfiguracionAction(empresaId: number | null): Promise<ActionResult<ICopiaInicial>> {
  try {
    return { success: true, data: await inicialRepository.copiar(empresaId) };
  } catch (error) {
    return handleError(error);
  }
}
