"use server";

import { handleError } from "@/server/lib/handlers";
import type { ActionResult } from "@/server/lib/types/action.type";
import { permisoCentroRepository } from "./repository";
import type { IPermisoCentro } from "./types";

export async function asignarPermisoCentroAction(empleadoId: number, centro: number, subcentros: number[]): Promise<ActionResult<IPermisoCentro[]>> {
  try {
    return { success: true, data: await permisoCentroRepository.asignar(empleadoId, centro, subcentros) };
  } catch (error) {
    return handleError(error);
  }
}
export async function eliminarPermisoCentroAction(id: number): Promise<ActionResult<IPermisoCentro[]>> {
  try {
    return { success: true, data: await permisoCentroRepository.eliminar(id) };
  } catch (error) {
    return handleError(error);
  }
}
export async function subcentrosConPermisoAction(centro: number): Promise<ActionResult<number[]>> {
  try {
    return { success: true, data: await permisoCentroRepository.subcentrosConPermiso(centro) };
  } catch (error) {
    return handleError(error);
  }
}
