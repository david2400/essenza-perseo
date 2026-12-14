"use server";

import { handleError } from "@/server/lib/handlers";
import type { ActionResult } from "@/server/lib/types/action.type";
import { registroRepository } from "./repository";
import type { Registro, TipoRegistro } from "./types";

export async function guardarRegistroAction(tipo: TipoRegistro, registro: Registro, nuevo: boolean, idCampo?: string): Promise<ActionResult<Registro>> {
  try {
    return { success: true, data: await registroRepository.guardar(tipo, registro, nuevo, idCampo) };
  } catch (error) {
    return handleError(error);
  }
}

export async function cambiarEstadoRegistroAction(tipo: TipoRegistro, id: Registro[string], estado: "A" | "I", idCampo?: string): Promise<ActionResult<void>> {
  try {
    await registroRepository.cambiarEstado(tipo, id, estado, idCampo);
    return { success: true, data: undefined };
  } catch (error) {
    return handleError(error);
  }
}
