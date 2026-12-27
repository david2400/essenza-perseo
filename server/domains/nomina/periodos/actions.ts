"use server";

import { handleError } from "@/server/lib/handlers";
import type { ActionResult } from "@/server/lib/types/action.type";
import { periodoRepository } from "./repository";
import type { IPeriodo, IResultadoCalculo } from "./types";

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

/** Vista previa del cálculo del periodo por contrato (no guarda la liquidación ni cambia el estado). */
export async function vistaPreviaCalculoAction(id: number): Promise<ActionResult<IResultadoCalculo[]>> {
  try {
    return { success: true, data: await periodoRepository.vistaPrevia(id) };
  } catch (error) {
    return handleError(error);
  }
}
