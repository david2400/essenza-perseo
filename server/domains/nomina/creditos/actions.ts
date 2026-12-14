"use server";

import { handleError } from "@/server/lib/handlers";
import type { ActionResult } from "@/server/lib/types/action.type";
import { creditoRepository } from "./repository";
import type { ICreditoEstudio } from "./types";

export async function crearCreditoEstudioAction(f: Pick<ICreditoEstudio, "empleadoId" | "programa" | "valor" | "tasa" | "plazo" | "fechaInicio" | "frecuencia">): Promise<ActionResult<ICreditoEstudio>> {
  try {
    return { success: true, data: await creditoRepository.crear(f) };
  } catch (error) {
    return handleError(error);
  }
}
