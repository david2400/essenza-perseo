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
