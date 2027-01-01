"use server";

import { handleError } from "@/server/lib/handlers";
import type { ActionResult } from "@/server/lib/types/action.type";
import { catalogoContableRepository as repo } from "./repository";
import type { IDistribucion, IGrupoConceptos, IGrupoConceptosDetalle, INuevaDistribucion, IPlanCuentas, IPlanCuentasDetalle, IPlanCuentasForm } from "./types";

async function ejecutar<T>(f: () => Promise<T>): Promise<ActionResult<T>> {
  try {
    return { success: true, data: await f() };
  } catch (error) {
    return handleError(error);
  }
}

export async function planCuentasAction(codigo: number): Promise<ActionResult<IPlanCuentasDetalle>> {
  return ejecutar(() => repo.plan(codigo));
}
/** `codigo` null crea el plan. */
export async function guardarPlanCuentasAction(codigo: number | null, d: IPlanCuentasForm): Promise<ActionResult<IPlanCuentas>> {
  return ejecutar(() => repo.guardarPlan(codigo, d));
}
export async function inactivarPlanCuentasAction(codigo: number): Promise<ActionResult<IPlanCuentas[]>> {
  return ejecutar(() => repo.inactivarPlan(codigo));
}
export async function grupoConceptosAction(codigo: number): Promise<ActionResult<IGrupoConceptosDetalle>> {
  return ejecutar(() => repo.grupo(codigo));
}
export async function crearGrupoConceptosAction(codigo: number, nombre: string): Promise<ActionResult<IGrupoConceptos>> {
  return ejecutar(() => repo.crearGrupo(codigo, nombre));
}
export async function actualizarGrupoConceptosAction(codigo: number, nombre: string, activo: boolean): Promise<ActionResult<IGrupoConceptos>> {
  return ejecutar(() => repo.actualizarGrupo(codigo, nombre, activo));
}
export async function crearDistribucionAction(d: INuevaDistribucion): Promise<ActionResult<IDistribucion[]>> {
  return ejecutar(() => repo.crearDistribucion(d));
}
export async function inactivarDistribucionAction(id: number): Promise<ActionResult<IDistribucion[]>> {
  return ejecutar(() => repo.inactivarDistribucion(id));
}
