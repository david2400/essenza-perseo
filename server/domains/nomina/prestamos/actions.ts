"use server";

import { handleError } from "@/server/lib/handlers";
import type { ActionResult } from "@/server/lib/types/action.type";
import { prestamoRepository as r } from "./repository";
import type { INuevoPrestamo, IPagoPrestamo, IPrestamosEmpleado } from "./types";

async function ejecutar<T>(fn: () => Promise<T>): Promise<ActionResult<T>> {
  try {
    return { success: true, data: await fn() };
  } catch (error) {
    return handleError(error);
  }
}

const hecho = async (accion: Promise<void>) => {
  await accion;
  return true as const;
};

export async function prestamosEmpleadoAction(empleadoId: number): Promise<ActionResult<IPrestamosEmpleado>> {
  return ejecutar(() => r.deEmpleado(empleadoId));
}
export async function pagosPrestamoAction(id: number): Promise<ActionResult<IPagoPrestamo[]>> {
  return ejecutar(() => r.pagos(id));
}
/** Avisos de lo que pasará al guardar (por ejemplo, desasentar la última nómina). */
export async function previsualizarPrestamoAction(p: INuevoPrestamo): Promise<ActionResult<string[]>> {
  return ejecutar(() => r.previsualizar(p));
}
export async function registrarPrestamoAction(p: INuevoPrestamo): Promise<ActionResult<string[]>> {
  return ejecutar(() => r.registrar(p));
}
export async function anularPrestamoAction(id: number): Promise<ActionResult<true>> {
  return ejecutar(() => hecho(r.anular(id)));
}
export async function terminarPrestamoAction(id: number): Promise<ActionResult<true>> {
  return ejecutar(() => hecho(r.terminar(id)));
}
export async function anularPrestamoAnteriorAction(id: number, fecha: string): Promise<ActionResult<true>> {
  return ejecutar(() => hecho(r.anularAnterior(id, fecha)));
}
