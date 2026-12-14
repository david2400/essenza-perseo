"use server";

import { handleError } from "@/server/lib/handlers";
import type { ActionResult } from "@/server/lib/types/action.type";
import { entregaDotacionRepository } from "./repository";
import type { IContabilizacionDotacion, IEntregaDotacion } from "./types";

export async function generarEntregasAction(dotacion: string, cantidad: number): Promise<ActionResult<IEntregaDotacion[]>> {
  try {
    return { success: true, data: await entregaDotacionRepository.generar(dotacion, cantidad) };
  } catch (error) {
    return handleError(error);
  }
}

export async function entregarDotacionAction(id: number, cantidad: number, fecha: string): Promise<ActionResult<IEntregaDotacion>> {
  try {
    return { success: true, data: await entregaDotacionRepository.entregar(id, cantidad, fecha) };
  } catch (error) {
    return handleError(error);
  }
}

export async function contabilizacionDotacionAction(anio: number, mes: number): Promise<ActionResult<IContabilizacionDotacion>> {
  try {
    return { success: true, data: await entregaDotacionRepository.contabilizacion(anio, mes) };
  } catch (error) {
    return handleError(error);
  }
}

export async function contabilizarDotacionAction(anio: number, mes: number): Promise<ActionResult<IContabilizacionDotacion>> {
  try {
    return { success: true, data: await entregaDotacionRepository.contabilizar(anio, mes) };
  } catch (error) {
    return handleError(error);
  }
}

export async function pasarDotacionASiesaAction(anio: number, mes: number): Promise<ActionResult<IContabilizacionDotacion>> {
  try {
    return { success: true, data: await entregaDotacionRepository.pasarASiesa(anio, mes) };
  } catch (error) {
    return handleError(error);
  }
}
