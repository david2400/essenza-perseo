"use server";

import { handleError } from "@/server/lib/handlers";
import type { ActionResult } from "@/server/lib/types/action.type";
import { aprendizRepository } from "./repository";
import type { IDatosPeriodoAprendiz, IPeriodoAprendiz } from "./types";

export async function guardarPeriodoAprendizAction(id: number | null, d: IDatosPeriodoAprendiz): Promise<ActionResult<IPeriodoAprendiz>> {
  try {
    return { success: true, data: id ? await aprendizRepository.actualizar(id, d) : await aprendizRepository.crear(d) };
  } catch (error) {
    return handleError(error);
  }
}

export async function inactivarPeriodoAprendizAction(id: number): Promise<ActionResult<IPeriodoAprendiz>> {
  try {
    return { success: true, data: await aprendizRepository.inactivar(id) };
  } catch (error) {
    return handleError(error);
  }
}
