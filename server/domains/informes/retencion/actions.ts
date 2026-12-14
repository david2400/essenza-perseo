"use server";

import { handleError } from "@/server/lib/handlers";
import type { ActionResult } from "@/server/lib/types/action.type";
import { certificadoRepository } from "./repository";
import type { ICertificado220 } from "./types";

export async function certificado220Action(empleadoId: number, anio: number): Promise<ActionResult<ICertificado220>> {
  try {
    return { success: true, data: await certificadoRepository.obtener(empleadoId, anio) };
  } catch (error) {
    return handleError(error);
  }
}
