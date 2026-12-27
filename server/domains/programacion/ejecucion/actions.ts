"use server";

import { handleError } from "@/server/lib/handlers";
import type { ActionResult } from "@/server/lib/types/action.type";
import { ejecucionRepository } from "./repository";
import type { IEjecucionDia, IFiltroEjecucion, Quincena } from "./types";

export async function consultarEjecucionAction(f: IFiltroEjecucion): Promise<ActionResult<IEjecucionDia[]>> {
  try {
    return { success: true, data: await ejecucionRepository.obtener(f) };
  } catch (error) {
    return handleError(error);
  }
}

export async function voBoFinalAction(anio: number, mes: number, empleadoIds: number[], quincena: Quincena, quitar: boolean): Promise<ActionResult<number>> {
  try {
    return { success: true, data: await ejecucionRepository.voBoFinal(anio, mes, empleadoIds, quincena, quitar) };
  } catch (error) {
    return handleError(error);
  }
}
