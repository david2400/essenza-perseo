"use server";

import { handleError } from "@/server/lib/handlers";
import type { ActionResult } from "@/server/lib/types/action.type";
import { horarioRepository } from "./repository";
import type { CodigoTurno, IProgramacionEmpleado } from "./types";

export async function asignarTurnoAction(empleadoId: number, dia: number, codigo: CodigoTurno): Promise<ActionResult<IProgramacionEmpleado>> {
  try {
    return { success: true, data: await horarioRepository.asignar(empleadoId, dia, codigo) };
  } catch (error) {
    return handleError(error);
  }
}
