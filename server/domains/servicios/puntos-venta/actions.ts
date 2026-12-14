"use server";

import { handleError } from "@/server/lib/handlers";
import type { ActionResult } from "@/server/lib/types/action.type";
import { puntoVentaRepository } from "./repository";
import type { ICreditoPuntoVenta, IPuntoVenta, IPuntoVentaForm } from "./types";

export async function guardarPuntoVentaAction(f: IPuntoVentaForm): Promise<ActionResult<IPuntoVenta>> {
  try {
    return { success: true, data: await puntoVentaRepository.guardar(f) };
  } catch (error) {
    return handleError(error);
  }
}

export async function estadoPuntoVentaAction(id: number, estado: "A" | "I"): Promise<ActionResult<void>> {
  try {
    await puntoVentaRepository.cambiarEstado(id, estado);
    return { success: true, data: undefined };
  } catch (error) {
    return handleError(error);
  }
}

export async function creditosPuntosVentaAction(desde: string, hasta: string): Promise<ActionResult<ICreditoPuntoVenta[]>> {
  try {
    return { success: true, data: await puntoVentaRepository.creditos(desde, hasta) };
  } catch (error) {
    return handleError(error);
  }
}

export async function registrarCreditosAction(ids: number[]): Promise<ActionResult<number>> {
  try {
    return { success: true, data: await puntoVentaRepository.registrar(ids) };
  } catch (error) {
    return handleError(error);
  }
}

export async function rechazarCreditoAction(id: number): Promise<ActionResult<void>> {
  try {
    await puntoVentaRepository.rechazar(id);
    return { success: true, data: undefined };
  } catch (error) {
    return handleError(error);
  }
}
