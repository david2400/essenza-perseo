"use server";

import { handleError } from "@/server/lib/handlers";
import type { ActionResult } from "@/server/lib/types/action.type";
import { novedadRepository } from "./repository";
import type { INovedadDatos, INovedadDetalle, INovedadNomina, IPlanoDatos, IPlanoFila } from "./types";

async function resultado<T>(accion: () => Promise<T>): Promise<ActionResult<T>> {
  try {
    return { success: true, data: await accion() };
  } catch (error) {
    return handleError(error);
  }
}

export async function detalleNovedadAction(id: number): Promise<ActionResult<INovedadDetalle>> {
  return resultado(() => novedadRepository().detalle(id));
}

/** Avisos de lo que pasará al guardar (desasentar, mover vacaciones, quitar turnos). */
export async function previsualizarNovedadAction(f: INovedadDatos, id: number | null): Promise<ActionResult<string[]>> {
  return resultado(() => novedadRepository().previsualizar(f, id));
}

export async function guardarNovedadAction(f: INovedadDatos, id: number | null): Promise<ActionResult<string[]>> {
  return resultado(() => novedadRepository().guardar(f, id));
}

export async function anularNovedadAction(id: number): Promise<ActionResult<true>> {
  return resultado(async () => {
    await novedadRepository().anular(id);
    return true as const;
  });
}

export async function terminarNovedadAction(id: number): Promise<ActionResult<true>> {
  return resultado(async () => {
    await novedadRepository().terminar(id);
    return true as const;
  });
}

export async function prorrogablesAction(empleadoId: number, fecha: string): Promise<ActionResult<INovedadNomina[]>> {
  return resultado(() => novedadRepository().prorrogables(empleadoId, fecha));
}

export async function finLicenciaAction(empleadoId: number, inicio: string): Promise<ActionResult<string>> {
  return resultado(() => novedadRepository().finLicencia(empleadoId, inicio));
}

export async function planoDescuentosAction(p: IPlanoDatos, cargar: boolean): Promise<ActionResult<IPlanoFila[]>> {
  return resultado(() => (cargar ? novedadRepository().cargarPlano(p) : novedadRepository().validarPlano(p)));
}
