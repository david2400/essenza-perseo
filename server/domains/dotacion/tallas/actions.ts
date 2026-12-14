"use server";

import { handleError } from "@/server/lib/handlers";
import type { ActionResult } from "@/server/lib/types/action.type";
import { tallasRepository } from "./repository";
import type { IFilaCargueTallas, ITallasEmpleado, ITallasEmpleadoForm } from "./types";

export async function guardarTallasAction(f: ITallasEmpleadoForm): Promise<ActionResult<ITallasEmpleado>> {
  try {
    return { success: true, data: await tallasRepository.guardar(f) };
  } catch (error) {
    return handleError(error);
  }
}

export async function validarCargueTallasAction(contenido: string, separador: "," | ";"): Promise<ActionResult<IFilaCargueTallas[]>> {
  try {
    return { success: true, data: await tallasRepository.validar(contenido, separador) };
  } catch (error) {
    return handleError(error);
  }
}

export async function cargarTallasAction(filas: IFilaCargueTallas[]): Promise<ActionResult<number>> {
  try {
    return { success: true, data: await tallasRepository.cargar(filas) };
  } catch (error) {
    return handleError(error);
  }
}
