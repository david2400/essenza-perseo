"use server";

import { handleError } from "@/server/lib/handlers";
import type { ActionResult } from "@/server/lib/types/action.type";
import { valeMenuRepository } from "./repository";
import type { IAutorizadoMenu, IEntregaMenu } from "./types";

export async function guardarDiasMenuAction(dias: string[]): Promise<ActionResult<string[]>> {
  try {
    return { success: true, data: await valeMenuRepository.guardarDias(dias) };
  } catch (error) {
    return handleError(error);
  }
}

export async function autorizarMenuAction(empleadoId: number, vlrEmpleado: number): Promise<ActionResult<IAutorizadoMenu>> {
  try {
    return { success: true, data: await valeMenuRepository.autorizar(empleadoId, vlrEmpleado) };
  } catch (error) {
    return handleError(error);
  }
}

export async function eliminarAutorizadoMenuAction(id: number): Promise<ActionResult<void>> {
  try {
    await valeMenuRepository.eliminarAutorizado(id);
    return { success: true, data: undefined };
  } catch (error) {
    return handleError(error);
  }
}

export async function entregarMenuAction(cedula: string, fecha: string): Promise<ActionResult<IEntregaMenu>> {
  try {
    return { success: true, data: await valeMenuRepository.entregar(cedula, fecha) };
  } catch (error) {
    return handleError(error);
  }
}

export async function grabarNovedadesMenuAction(desde: string, hasta: string): Promise<ActionResult<number>> {
  try {
    return { success: true, data: await valeMenuRepository.grabarNovedades(desde, hasta) };
  } catch (error) {
    return handleError(error);
  }
}
