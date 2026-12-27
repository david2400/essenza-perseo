"use server";

import { handleError } from "@/server/lib/handlers";
import type { ActionResult } from "@/server/lib/types/action.type";
import { nominaElectronicaRepository as r } from "./repository";
import type { IMonitorNel, IResultadoGeneracionNel, TipoNotaNel } from "./types";

async function ejecutar<T>(fn: () => Promise<T>): Promise<ActionResult<T>> {
  try {
    return { success: true, data: await fn() };
  } catch (error) {
    return handleError(error);
  }
}

export async function monitorNelAction(a: number, m: number, t: TipoNotaNel): Promise<ActionResult<IMonitorNel>> {
  return ejecutar(() => r.monitor(a, m, t));
}
export async function generarNelAction(a: number, m: number, t: TipoNotaNel): Promise<ActionResult<IResultadoGeneracionNel>> {
  return ejecutar(() => r.generar(a, m, t));
}
export async function eliminarNelAction(a: number, m: number, t: TipoNotaNel): Promise<ActionResult<number>> {
  return ejecutar(() => r.eliminar(a, m, t));
}
export async function enviarPendientesNelAction(a: number, m: number, t: TipoNotaNel): Promise<ActionResult<IResultadoGeneracionNel>> {
  return ejecutar(() => r.enviarPendientes(a, m, t));
}
export async function documentoNelAction(numeroNomina: string): Promise<ActionResult<Record<string, unknown>>> {
  return ejecutar(() => r.documento(numeroNomina));
}
export async function cambiarEnvioNelAction(activo: boolean): Promise<ActionResult<boolean>> {
  return ejecutar(async () => {
    await r.cambiarEnvio(activo);
    return activo;
  });
}
