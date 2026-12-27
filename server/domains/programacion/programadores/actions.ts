"use server";

import { handleError } from "@/server/lib/handlers";
import type { ActionResult } from "@/server/lib/types/action.type";
import { programadorRepository as r } from "./repository";
import type { IEmpleadoProgramado, IFiltroProgramados, IProgramadorTurnos, IReemplazoNomenclatura } from "./types";

async function ejecutar<T>(fn: () => Promise<T>): Promise<ActionResult<T>> {
  try {
    return { success: true, data: await fn() };
  } catch (error) {
    return handleError(error);
  }
}

export async function programadoresTurnosAction(): Promise<ActionResult<IProgramadorTurnos[]>> {
  return ejecutar(() => r.programadores());
}
export async function empleadosProgramadosAction(f: IFiltroProgramados): Promise<ActionResult<IEmpleadoProgramado[]>> {
  return ejecutar(() => r.empleados(f));
}
export async function reasignarProgramadorTurnosAction(empleados: number[], programadorId: number | null): Promise<ActionResult<number>> {
  return ejecutar(() => r.reasignar(empleados, programadorId));
}
export async function nomenclaturaAction(): Promise<ActionResult<IReemplazoNomenclatura[]>> {
  return ejecutar(() => r.nomenclatura());
}
export async function guardarNomenclaturaAction(pares: IReemplazoNomenclatura[]): Promise<ActionResult<IReemplazoNomenclatura[]>> {
  return ejecutar(() => r.guardarNomenclatura(pares));
}
