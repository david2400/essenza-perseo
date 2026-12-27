"use server";

import { handleError } from "@/server/lib/handlers";
import type { ActionResult } from "@/server/lib/types/action.type";
import { deduccionRepository as r } from "./repository";
import type { IGuardarPerfilRetencion, IPerfilRetencion } from "./types";

async function ejecutar<T>(fn: () => Promise<T>): Promise<ActionResult<T>> {
  try {
    return { success: true, data: await fn() };
  } catch (error) {
    return handleError(error);
  }
}

export async function perfilRetencionAction(empleadoId: number, anio?: number, periodo?: number): Promise<ActionResult<IPerfilRetencion | null>> {
  return ejecutar(() => r.perfil(empleadoId, anio, periodo));
}
export async function calcularPorcentajeFijoAction(empleadoId: number, anio: number, periodo: number): Promise<ActionResult<IPerfilRetencion>> {
  return ejecutar(() => r.calcularPorcentaje(empleadoId, anio, periodo));
}
export async function guardarPerfilRetencionAction(f: IGuardarPerfilRetencion): Promise<ActionResult<IPerfilRetencion | null>> {
  return ejecutar(() => r.guardar(f));
}
