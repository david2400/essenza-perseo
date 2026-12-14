"use server";

import { handleError } from "@/server/lib/handlers";
import type { ActionResult } from "@/server/lib/types/action.type";
import { fechaCierreRepository } from "./repository";
import type { IFechaCierre } from "./types";

export async function fechasCierreAction(anio: number): Promise<ActionResult<IFechaCierre[]>> {
  try {
    return { success: true, data: await fechaCierreRepository.list(anio) };
  } catch (error) {
    return handleError(error);
  }
}

export async function guardarFechasCierreAction(anio: number, fechas: IFechaCierre[]): Promise<ActionResult<IFechaCierre[]>> {
  try {
    return { success: true, data: await fechaCierreRepository.guardar(anio, fechas) };
  } catch (error) {
    return handleError(error);
  }
}

export async function copiarFechasCierreAction(anio: number): Promise<ActionResult<IFechaCierre[]>> {
  try {
    return { success: true, data: await fechaCierreRepository.copiarAnterior(anio) };
  } catch (error) {
    return handleError(error);
  }
}
