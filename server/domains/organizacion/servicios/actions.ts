"use server";

import { handleError } from "@/server/lib/handlers";
import type { ActionResult } from "@/server/lib/types/action.type";
import { servicioRepository } from "./repository";
import type { IAsignacionServicio, IServicioOrganizacion } from "./types";

export async function crearServicioAction(nombre: string, activo = true): Promise<ActionResult<IServicioOrganizacion>> {
  try {
    return { success: true, data: await servicioRepository.crear(nombre, activo) };
  } catch (error) {
    return handleError(error);
  }
}

export async function actualizarServicioAction(id: number, cambios: { nombre?: string; activo?: boolean }): Promise<ActionResult<IServicioOrganizacion>> {
  try {
    return { success: true, data: await servicioRepository.actualizar(id, cambios) };
  } catch (error) {
    return handleError(error);
  }
}

export async function asignarPersonalServicioAction(empleadoId: number, servicioId: number): Promise<ActionResult<IAsignacionServicio[]>> {
  try {
    return { success: true, data: await servicioRepository.asignar(empleadoId, servicioId) };
  } catch (error) {
    return handleError(error);
  }
}

export async function quitarServicioEmpleadoAction(empleadoId: number): Promise<ActionResult<IAsignacionServicio[]>> {
  try {
    return { success: true, data: await servicioRepository.quitar(empleadoId) };
  } catch (error) {
    return handleError(error);
  }
}
