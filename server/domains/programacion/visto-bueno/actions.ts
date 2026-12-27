"use server";

import { handleError } from "@/server/lib/handlers";
import type { ActionResult } from "@/server/lib/types/action.type";
import { voboRepository } from "./repository";
import type { IFiltroVoBo, IResultadoVoBo, IVoBoMes } from "./types";

export async function consultarVoBoAction(f: IFiltroVoBo): Promise<ActionResult<IVoBoMes>> {
  try {
    return { success: true, data: await voboRepository.obtener(f) };
  } catch (error) {
    return handleError(error);
  }
}

export async function aprobarVoBoAction(anio: number, mes: number, empleadoIds: number[]): Promise<ActionResult<IResultadoVoBo>> {
  try {
    return { success: true, data: await voboRepository.aprobar(anio, mes, empleadoIds) };
  } catch (error) {
    return handleError(error);
  }
}

export async function quitarVoBoAction(anio: number, mes: number, empleadoIds: number[]): Promise<ActionResult<IResultadoVoBo>> {
  try {
    return { success: true, data: await voboRepository.quitar(anio, mes, empleadoIds) };
  } catch (error) {
    return handleError(error);
  }
}
