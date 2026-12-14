"use server";

import { handleError } from "@/server/lib/handlers";
import type { ActionResult } from "@/server/lib/types/action.type";
import { prenominaRepository } from "./repository";
import type { IDetalleNomina, IPrenominaFila } from "./types";

export async function detalleNominaAction(empleadoId: number): Promise<ActionResult<IDetalleNomina[]>> {
  try {
    return { success: true, data: await prenominaRepository.detalle(empleadoId) };
  } catch (error) {
    return handleError(error);
  }
}

export async function generarPrenominaAction(): Promise<ActionResult<IPrenominaFila[]>> {
  try {
    return { success: true, data: await prenominaRepository.generar() };
  } catch (error) {
    return handleError(error);
  }
}
