"use server";

import { handleError } from "@/server/lib/handlers";
import type { ActionResult } from "@/server/lib/types/action.type";
import { empleadoRepository } from "./repository";
import type { IEmpleado, IEmpleadoForm } from "./types";

export async function guardarEmpleadoAction(datos: IEmpleadoForm, id?: number): Promise<ActionResult<IEmpleado>> {
  try {
    return { success: true, data: await empleadoRepository.save(datos, id) };
  } catch (error) {
    return handleError(error);
  }
}

/** Reemplaza las profesiones (códigos CUOC) del empleado: PUT `/payroll/employees/{id}/professions`. */
export async function guardarProfesionesAction(empleadoId: number, codigos: string[]): Promise<ActionResult<string[]>> {
  try {
    return { success: true, data: await empleadoRepository.guardarProfesiones(empleadoId, codigos) };
  } catch (error) {
    return handleError(error);
  }
}
