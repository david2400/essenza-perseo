"use server";

import { handleError } from "@/server/lib/handlers";
import type { ActionResult } from "@/server/lib/types/action.type";
import { entregaRepository as r } from "./repository";
import type { IAsientoDotacion, IEntregaDotacion, IItemEntregaDotacion, ILineaEntregaDotacion, IPendienteDotacion, IResultadoContabilizacionDotacion, IResultadoEntregaDotacion } from "./types";

async function ejecutar<T>(fn: () => Promise<T>): Promise<ActionResult<T>> {
  try {
    return { success: true, data: await fn() };
  } catch (error) {
    return handleError(error);
  }
}

export async function buscarInscritosDotacionAction(documento: string): Promise<ActionResult<{ empleadoId: number; cedula: string; nombre: string }[]>> {
  return ejecutar(() => r.inscritos(documento));
}
export async function pendientesDotacionAction(paqueteId: number, empleadoId: number): Promise<ActionResult<IPendienteDotacion[]>> {
  return ejecutar(() => r.pendientes(paqueteId, empleadoId));
}
export async function entregarDotacionAction(paqueteId: number, empleadoId: number, lineas: ILineaEntregaDotacion[]): Promise<ActionResult<{ resultado: IResultadoEntregaDotacion; entregas: IEntregaDotacion[] }>> {
  return ejecutar(async () => {
    const resultado = await r.entregar(paqueteId, empleadoId, lineas);
    return { resultado, entregas: await r.entregas() };
  });
}
export async function itemsEntregaDotacionAction(entregaId: number): Promise<ActionResult<IItemEntregaDotacion[]>> {
  return ejecutar(() => r.items(entregaId));
}
export async function asientosDotacionAction(mes: number | null): Promise<ActionResult<IAsientoDotacion[]>> {
  return ejecutar(() => r.asientos(mes));
}
export async function contabilizarDotacionAction(): Promise<ActionResult<IResultadoContabilizacionDotacion>> {
  return ejecutar(() => r.contabilizar());
}
export async function enviarDotacionSiesaAction(): Promise<ActionResult<string>> {
  return ejecutar(() => r.enviarSiesa());
}
