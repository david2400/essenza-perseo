"use server";

import { handleError } from "@/server/lib/handlers";
import type { ActionResult } from "@/server/lib/types/action.type";
import { fechaCierreRepository } from "./repository";
import type { IFiltroCierre, INuevaVentana, IVentanaCierre } from "./types";

export async function fechasCierreAction(f: IFiltroCierre): Promise<ActionResult<IVentanaCierre[]>> {
  try {
    return { success: true, data: await fechaCierreRepository.list(f) };
  } catch (error) {
    return handleError(error);
  }
}

export async function siguienteInicioCierreAction(jornadaId: number, anio: number): Promise<ActionResult<string | null>> {
  try {
    return { success: true, data: await fechaCierreRepository.siguienteInicio(jornadaId, anio) };
  } catch (error) {
    return handleError(error);
  }
}

export async function guardarFechasCierreAction(jornadaId: number, anio: number, filas: INuevaVentana[]): Promise<ActionResult<IVentanaCierre[]>> {
  try {
    return { success: true, data: await fechaCierreRepository.reemplazar(jornadaId, anio, filas) };
  } catch (error) {
    return handleError(error);
  }
}
