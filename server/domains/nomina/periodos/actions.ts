"use server";

import { handleError } from "@/server/lib/handlers";
import type { ActionResult } from "@/server/lib/types/action.type";
import { periodoRepository } from "./repository";
import type { IPeriodo } from "./types";

export async function avanzarPeriodoAction(id: number): Promise<ActionResult<IPeriodo>> {
  try {
    return { success: true, data: await periodoRepository.avanzar(id) };
  } catch (error) {
    return handleError(error);
  }
}

export async function anularPeriodoAction(id: number): Promise<ActionResult<IPeriodo>> {
  try {
    return { success: true, data: await periodoRepository.anular(id) };
  } catch (error) {
    return handleError(error);
  }
}
