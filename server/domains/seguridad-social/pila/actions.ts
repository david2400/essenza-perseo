"use server";

import { handleError } from "@/server/lib/handlers";
import type { ActionResult } from "@/server/lib/types/action.type";
import { pilaRepository } from "./repository";
import type { IArchivoPila, IPlanillaPila, IUnidadPila } from "./types";

async function ejecutar<T>(fn: () => Promise<T>): Promise<ActionResult<T>> {
  try {
    return { success: true, data: await fn() };
  } catch (error) {
    return handleError(error);
  }
}

export async function consultarPilaAction(anio: number, mes: number, unidadId: number | null): Promise<ActionResult<IPlanillaPila>> {
  return ejecutar(() => pilaRepository.consultar(anio, mes, unidadId));
}
export async function generarPilaAction(anio: number, mes: number, unidadId: number): Promise<ActionResult<IPlanillaPila>> {
  return ejecutar(() => pilaRepository.generar(anio, mes, unidadId));
}
export async function cerrarPilaAction(anio: number, mes: number, unidadId: number): Promise<ActionResult<IPlanillaPila>> {
  return ejecutar(() => pilaRepository.cerrar(anio, mes, unidadId));
}
export async function archivoPilaAction(anio: number, mes: number, unidadId: number | null): Promise<ActionResult<IArchivoPila>> {
  return ejecutar(() => pilaRepository.archivo(anio, mes, unidadId));
}
export async function unidadesPilaAction(): Promise<ActionResult<IUnidadPila[]>> {
  return ejecutar(() => pilaRepository.unidades());
}
