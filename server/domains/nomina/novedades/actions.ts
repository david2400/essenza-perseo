"use server";

import { handleError } from "@/server/lib/handlers";
import type { ActionResult } from "@/server/lib/types/action.type";
import { novedadRepository } from "./repository";
import type { INovedad, INovedadForm, IPlanoDdnFila } from "./types";

export async function guardarNovedadAction(f: INovedadForm): Promise<ActionResult<INovedad>> {
  try {
    return { success: true, data: await novedadRepository.guardar(f) };
  } catch (error) {
    return handleError(error);
  }
}

export async function anularNovedadAction(id: number): Promise<ActionResult<INovedad>> {
  try {
    return { success: true, data: await novedadRepository.anular(id) };
  } catch (error) {
    return handleError(error);
  }
}

export async function validarPlanoDdnAction(contenido: string, separador: string): Promise<ActionResult<IPlanoDdnFila[]>> {
  try {
    return { success: true, data: await novedadRepository.validarPlano(contenido, separador) };
  } catch (error) {
    return handleError(error);
  }
}

export async function cargarPlanoDdnAction(filas: IPlanoDdnFila[]): Promise<ActionResult<number>> {
  try {
    return { success: true, data: await novedadRepository.cargarPlano(filas) };
  } catch (error) {
    return handleError(error);
  }
}
