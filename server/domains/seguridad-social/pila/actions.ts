"use server";

import { handleError } from "@/server/lib/handlers";
import type { ActionResult } from "@/server/lib/types/action.type";
import { pilaRepository } from "./repository";
import type { IResumenPila } from "./types";

export async function resumenPilaAction(anio: number, mes: number, planilla: "E" | "K"): Promise<ActionResult<IResumenPila>> {
  try {
    return { success: true, data: await pilaRepository.resumen(anio, mes, planilla) };
  } catch (error) {
    return handleError(error);
  }
}

export async function procesarPilaAction(anio: number, mes: number, planilla: "E" | "K"): Promise<ActionResult<IResumenPila>> {
  try {
    return { success: true, data: await pilaRepository.procesar(anio, mes, planilla) };
  } catch (error) {
    return handleError(error);
  }
}
