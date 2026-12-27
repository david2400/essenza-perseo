"use server";

import { handleError } from "@/server/lib/handlers";
import type { ActionResult } from "@/server/lib/types/action.type";
import { parametroRetencionRepository as repo } from "./repository";
import type { INuevoRango, IParametrosRetencion, IRangoRetencion } from "./types";

const ejecutar = async <T,>(f: () => Promise<T>): Promise<ActionResult<T>> => {
  try {
    return { success: true, data: await f() };
  } catch (error) {
    return handleError(error);
  }
};

export async function crearParametrosRetencionAction(p: IParametrosRetencion): Promise<ActionResult<IParametrosRetencion>> {
  return ejecutar(() => repo.crear(p));
}
export async function guardarParametrosRetencionAction(p: IParametrosRetencion): Promise<ActionResult<IParametrosRetencion>> {
  return ejecutar(() => repo.actualizar(p));
}
export async function eliminarParametrosRetencionAction(anio: number): Promise<ActionResult<number>> {
  return ejecutar(async () => (await repo.eliminar(anio), anio));
}
export async function agregarRangosRetencionAction(anio: number, rangos: INuevoRango[]): Promise<ActionResult<IRangoRetencion[]>> {
  return ejecutar(() => repo.agregarRangos(anio, rangos));
}
export async function eliminarRangoRetencionAction(id: number): Promise<ActionResult<number>> {
  return ejecutar(async () => (await repo.eliminarRango(id), id));
}
export async function eliminarRangosAnioRetencionAction(anio: number): Promise<ActionResult<number>> {
  return ejecutar(() => repo.eliminarRangosAnio(anio));
}
