"use server";

import { handleError } from "@/server/lib/handlers";
import type { ActionResult } from "@/server/lib/types/action.type";
import { contratoRepository } from "./repository";
import type { IContrato, IOtroSi, IRetiro } from "./types";

export async function generarOtroSiAction(p: IOtroSi): Promise<ActionResult<IContrato>> {
  try {
    return { success: true, data: await contratoRepository.otroSi(p) };
  } catch (error) {
    return handleError(error);
  }
}

export async function actualizarContratoAction(p: IOtroSi): Promise<ActionResult<IContrato>> {
  try {
    return { success: true, data: await contratoRepository.actualizar(p) };
  } catch (error) {
    return handleError(error);
  }
}

export async function validarRetiroAction(contratoId: number): Promise<ActionResult<string | null>> {
  try {
    return { success: true, data: await contratoRepository.bloqueoRetiro(contratoId) };
  } catch (error) {
    return handleError(error);
  }
}

export async function vacacionesPendientesAction(empleadoId: number, hasta: string): Promise<ActionResult<number | null>> {
  try {
    return { success: true, data: await contratoRepository.vacacionesPendientes(empleadoId, hasta) };
  } catch (error) {
    return handleError(error);
  }
}

export async function retirarEmpleadoAction(p: IRetiro): Promise<ActionResult<IContrato>> {
  try {
    return { success: true, data: await contratoRepository.retirar(p) };
  } catch (error) {
    return handleError(error);
  }
}
