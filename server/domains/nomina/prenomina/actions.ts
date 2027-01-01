"use server";

import { handleError } from "@/server/lib/handlers";
import type { ActionResult } from "@/server/lib/types/action.type";
import { prenominaRepository } from "./repository";
import type { IDetalleNomina, IFiltroPrenomina, IPrenominaFila, IResultadoPrenomina } from "./types";

async function ejecutar<T>(operacion: () => Promise<T>): Promise<ActionResult<T>> {
  try {
    return { success: true, data: await operacion() };
  } catch (error) {
    return handleError(error);
  }
}

export async function consultarPrenominaAction(f: IFiltroPrenomina): Promise<ActionResult<IPrenominaFila[]>> {
  return ejecutar(() => prenominaRepository.filas(f));
}

export async function detalleNominaAction(f: IFiltroPrenomina, empleadoId: number, contratoId: number): Promise<ActionResult<IDetalleNomina[]>> {
  return ejecutar(() => prenominaRepository.detalle(f, empleadoId, contratoId));
}

export async function generarPrenominaAction(f: IFiltroPrenomina): Promise<ActionResult<IResultadoPrenomina>> {
  return ejecutar(() => prenominaRepository.generar(f));
}

export async function asentarPrenominaAction(f: IFiltroPrenomina, empleadoId: number): Promise<ActionResult<IPrenominaFila[]>> {
  return ejecutar(() => prenominaRepository.asentar(f, empleadoId));
}

export async function desasentarPrenominaAction(f: IFiltroPrenomina, empleadoId: number, contratoId: number): Promise<ActionResult<IPrenominaFila[]>> {
  return ejecutar(() => prenominaRepository.desasentar(f, empleadoId, contratoId));
}
