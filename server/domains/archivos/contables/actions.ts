"use server";

import { handleError } from "@/server/lib/handlers";
import type { ActionResult } from "@/server/lib/types/action.type";
import { contableRepository as r } from "./repository";
import type { IMigracionSiesa, IResultadoContable, ITablaReporte } from "./types";

async function ejecutar<T>(fn: () => Promise<T>): Promise<ActionResult<T>> {
  try {
    return { success: true, data: await fn() };
  } catch (error) {
    return handleError(error);
  }
}

export async function consultarContableAction(a: number, m: number, u: number): Promise<ActionResult<IResultadoContable>> {
  return ejecutar(() => r.consultar(a, m, u));
}
export async function generarContableAction(a: number, m: number, u: number): Promise<ActionResult<IResultadoContable>> {
  return ejecutar(() => r.generar(a, m, u));
}
export async function monitorContableAction(a: number, m: number, u: number): Promise<ActionResult<ITablaReporte[]>> {
  return ejecutar(() => r.monitor(a, m, u));
}
export async function pasarASiesaAction(u: number): Promise<ActionResult<IMigracionSiesa[]>> {
  return ejecutar(() => r.pasarASiesa(u));
}
