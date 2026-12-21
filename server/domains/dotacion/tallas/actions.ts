"use server";

import { handleError } from "@/server/lib/handlers";
import type { ActionResult } from "@/server/lib/types/action.type";
import { tallasRepository as r } from "./repository";
import type { IEmpleadoDotacion, IFilaCargueTallas, ITallasEmpleado } from "./types";

async function ejecutar<T>(fn: () => Promise<T>): Promise<ActionResult<T>> {
  try {
    return { success: true, data: await fn() };
  } catch (error) {
    return handleError(error);
  }
}

export async function empleadosDotacionAction(unidadId: number | null, areaId: number | null): Promise<ActionResult<IEmpleadoDotacion[]>> {
  return ejecutar(() => r.empleados(unidadId, areaId));
}
export async function tallasEmpleadoAction(empleadoId: number): Promise<ActionResult<ITallasEmpleado>> {
  return ejecutar(() => r.tallas(empleadoId));
}
export async function guardarTallasAction(empleadoId: number, recibeDotacion: boolean, tallas: { tipoArticuloId: number; talla: string }[]): Promise<ActionResult<ITallasEmpleado>> {
  return ejecutar(() => r.guardar(empleadoId, recibeDotacion, tallas));
}
export async function eliminarTallasAction(empleadoId: number): Promise<ActionResult<void>> {
  return ejecutar(() => r.eliminar(empleadoId));
}
export async function validarCargueTallasAction(contenido: string, separador: "," | ";"): Promise<ActionResult<IFilaCargueTallas[]>> {
  return ejecutar(() => r.validarCargue(contenido, separador));
}
export async function cargarTallasAction(filas: IFilaCargueTallas[]): Promise<ActionResult<number>> {
  return ejecutar(() => r.cargar(filas));
}
