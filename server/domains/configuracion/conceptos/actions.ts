"use server";

import { handleError } from "@/server/lib/handlers";
import type { ActionResult } from "@/server/lib/types/action.type";
import { ajustesConceptoRepository } from "./repository";
import type { IAjustesConcepto, IPapelesConceptos } from "./types";

export async function ajustesConceptoAction(id: number): Promise<ActionResult<IAjustesConcepto>> {
  try {
    return { success: true, data: await ajustesConceptoRepository.ajustes(id) };
  } catch (error) {
    return handleError(error);
  }
}

export async function guardarAjustesConceptoAction(id: number, nombre: string | undefined, reglas: Record<string, string | null>): Promise<ActionResult<IAjustesConcepto>> {
  try {
    return { success: true, data: await ajustesConceptoRepository.guardar(id, nombre, reglas) };
  } catch (error) {
    return handleError(error);
  }
}

export async function asignarPapelConceptoAction(clave: string, conceptos: number[]): Promise<ActionResult<IPapelesConceptos>> {
  try {
    return { success: true, data: await ajustesConceptoRepository.asignarPapel(clave, conceptos) };
  } catch (error) {
    return handleError(error);
  }
}
