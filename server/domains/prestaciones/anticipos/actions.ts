"use server";

import { handleError } from "@/server/lib/handlers";
import type { ActionResult } from "@/server/lib/types/action.type";
import { anticipoRepository } from "./repository";
import type { IAnticipo, IAnticipoForm, ISaldoCesantias } from "./types";

export async function saldoCesantiasAction(empleadoId: number): Promise<ActionResult<ISaldoCesantias>> {
  try {
    return { success: true, data: await anticipoRepository.saldo(empleadoId) };
  } catch (error) {
    return handleError(error);
  }
}

export async function registrarAnticipoAction(f: IAnticipoForm): Promise<ActionResult<IAnticipo>> {
  try {
    return { success: true, data: await anticipoRepository.registrar(f) };
  } catch (error) {
    return handleError(error);
  }
}
