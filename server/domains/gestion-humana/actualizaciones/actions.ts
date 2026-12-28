"use server";

import { handleError } from "@/server/lib/handlers";
import type { ActionResult } from "@/server/lib/types/action.type";
import { actualizacionRepository as repo } from "./repository";
import type { IDetalleActualizacion } from "./types";

async function ejecutar<T>(fn: () => Promise<T>): Promise<ActionResult<T>> {
  try {
    return { success: true, data: await fn() };
  } catch (error) {
    return handleError(error);
  }
}

export async function detalleActualizacionAction(id: number, cedula: string): Promise<ActionResult<IDetalleActualizacion>> {
  return ejecutar(() => repo.detalle(id, cedula));
}
export async function marcarActualizacionAplicadaAction(id: number): Promise<ActionResult<number>> {
  return ejecutar(async () => (await repo.marcarAplicada(id), id));
}
export async function aprobarEstudioAction(empleadoId: number, estudioId: number): Promise<ActionResult<number>> {
  return ejecutar(async () => (await repo.aprobarEstudio(empleadoId, estudioId), estudioId));
}
