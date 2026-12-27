"use server";

import { handleError } from "@/server/lib/handlers";
import type { ActionResult } from "@/server/lib/types/action.type";
import { anticipoRepository as r } from "./repository";
import type { IAnticipoCesantias, ICotizacionAnticipo, INuevoAnticipo } from "./types";

async function ejecutar<T>(fn: () => Promise<T>): Promise<ActionResult<T>> {
  try {
    return { success: true, data: await fn() };
  } catch (error) {
    return handleError(error);
  }
}

/** Liquidación disponible y anticipos activos del funcionario (anticipos() del PHP). */
export async function cesantiasEmpleadoAction(empleadoId: number): Promise<ActionResult<{ cotizacion: ICotizacionAnticipo; anticipos: IAnticipoCesantias[] }>> {
  return ejecutar(async () => {
    const [cotizacion, anticipos] = await Promise.all([r.cotizacion(empleadoId), r.anticipos(empleadoId)]);
    return { cotizacion, anticipos };
  });
}
export async function registrarAnticipoAction(empleadoId: number, a: INuevoAnticipo): Promise<ActionResult<number>> {
  return ejecutar(() => r.registrar(empleadoId, a));
}
export async function anularAnticipoAction(empleadoId: number, controlId: number): Promise<ActionResult<true>> {
  return ejecutar(async () => (await r.anular(empleadoId, controlId), true as const));
}
export async function memorandoAnticipoAction(empleadoId: number, motivo: string, valor: number): Promise<ActionResult<Record<string, string>>> {
  return ejecutar(() => r.memorando(empleadoId, motivo, valor));
}
export async function impresionAnticipoAction(empleadoId: number, controlId: number): Promise<ActionResult<Record<string, string>>> {
  return ejecutar(() => r.impresion(empleadoId, controlId));
}
