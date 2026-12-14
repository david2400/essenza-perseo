"use server";

import { handleError } from "@/server/lib/handlers";
import type { ActionResult } from "@/server/lib/types/action.type";
import { aspiranteRepository } from "./repository";
import type { EstadoAspirante, IAspirante, IAspiranteForm } from "./types";

export async function cambiarEstadoAspiranteAction(id: number, estado: EstadoAspirante): Promise<ActionResult<IAspirante>> {
  try {
    return { success: true, data: await aspiranteRepository.cambiarEstado(id, estado) };
  } catch (error) {
    return handleError(error);
  }
}

export async function eliminarAspiranteAction(id: number): Promise<ActionResult<void>> {
  try {
    await aspiranteRepository.eliminar(id);
    return { success: true, data: undefined };
  } catch (error) {
    return handleError(error);
  }
}

/** Busca un aspirante aprobado para precargar el formulario de empleado. */
export async function buscarAspiranteAprobadoAction(cedula: string): Promise<ActionResult<IAspirante | null>> {
  try {
    return { success: true, data: await aspiranteRepository.aprobadoPorCedula(cedula) };
  } catch (error) {
    return handleError(error);
  }
}

export async function guardarAspiranteAction(form: IAspiranteForm): Promise<ActionResult<IAspirante>> {
  try {
    return { success: true, data: await aspiranteRepository.guardar(form) };
  } catch (error) {
    return handleError(error);
  }
}
