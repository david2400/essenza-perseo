"use server";

import { handleError } from "@/server/lib/handlers";
import type { ActionResult } from "@/server/lib/types/action.type";
import { servicioRepository } from "./repository";
import type { IAsignacionServicio } from "./types";

export async function asignarPersonalServicioAction(servicio: string, empleadoId: number): Promise<ActionResult<IAsignacionServicio>> {
  try {
    return { success: true, data: await servicioRepository.asignar(servicio, empleadoId) };
  } catch (error) {
    return handleError(error);
  }
}

export async function cambiarEstadoAsignacionAction(id: number, estado: "A" | "I"): Promise<ActionResult<IAsignacionServicio>> {
  try {
    return { success: true, data: await servicioRepository.cambiarEstado(id, estado) };
  } catch (error) {
    return handleError(error);
  }
}
