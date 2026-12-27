"use server";

import { handleError } from "@/server/lib/handlers";
import type { ActionResult } from "@/server/lib/types/action.type";
import { prestamoRepository as r } from "./repository";
import type { IContratoPrestamo, IMovimientoPrestamo, INuevoPrestamo, IPrestamo } from "./types";

async function ejecutar<T>(fn: () => Promise<T>): Promise<ActionResult<T>> {
  try {
    return { success: true, data: await fn() };
  } catch (error) {
    return handleError(error);
  }
}

export async function prestamosEmpleadoAction(empleadoId: number): Promise<ActionResult<{ contrato: IContratoPrestamo; prestamos: IPrestamo[] }>> {
  return ejecutar(async () => {
    const contrato = await r.contrato(empleadoId);
    return { contrato, prestamos: await r.prestamos(contrato.id) };
  });
}
export async function movimientosPrestamoAction(prestamoId: number): Promise<ActionResult<IMovimientoPrestamo[]>> {
  return ejecutar(() => r.movimientos(prestamoId));
}
export async function abrirPrestamoAction(contratoId: number, p: INuevoPrestamo): Promise<ActionResult<IPrestamo>> {
  return ejecutar(() => r.abrir(contratoId, p));
}
export async function cancelarPrestamoAction(prestamoId: number, fecha: string): Promise<ActionResult<IPrestamo>> {
  return ejecutar(() => r.cancelar(prestamoId, fecha));
}
