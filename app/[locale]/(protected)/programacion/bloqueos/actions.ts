"use server";

import { alternarBloqueoAction, reasignarProgramadorAction } from "@/server/domains/programacion/bloqueos";
import type { IBloqueo, IProgramador } from "@/server/domains/programacion/bloqueos";

export async function alternarBloqueoServerAction(id: number) {
  return alternarBloqueoAction(id);
}

export async function reasignarProgramadorServerAction(empleadoId: number, programador: string) {
  return reasignarProgramadorAction(empleadoId, programador);
}
