"use server";

import { handleError } from "@/server/lib/handlers";
import type { ActionResult } from "@/server/lib/types/action.type";
import { informeIncapacidadesRepository as r } from "./repository";
import type { AlcanceIc, IInformeIc, IPoblacionIc } from "./types";

async function ejecutar<T>(fn: () => Promise<T>): Promise<ActionResult<T>> {
  try {
    return { success: true, data: await fn() };
  } catch (error) {
    return handleError(error);
  }
}

export async function informeIcAction(alcance: AlcanceIc): Promise<ActionResult<IInformeIc>> {
  return ejecutar(() => r.informe(alcance));
}
export async function poblacionIcAction(alcance: AlcanceIc, anio: number, mes: number): Promise<ActionResult<IPoblacionIc[]>> {
  return ejecutar(() => r.poblacion(alcance, anio, mes));
}
