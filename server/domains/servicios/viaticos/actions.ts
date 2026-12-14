"use server";

import { handleError } from "@/server/lib/handlers";
import type { ActionResult } from "@/server/lib/types/action.type";
import { viaticoRepository } from "./repository";
import type { IParametroViatico, ISolicitudViatico, ISolicitudViaticoForm } from "./types";

export async function solicitarViaticoAction(f: ISolicitudViaticoForm): Promise<ActionResult<ISolicitudViatico>> {
  try {
    return { success: true, data: await viaticoRepository.solicitar(f) };
  } catch (error) {
    return handleError(error);
  }
}

export async function resolverViaticoAction(id: number, estado: "Confirmada" | "Rechazada"): Promise<ActionResult<ISolicitudViatico>> {
  try {
    return { success: true, data: await viaticoRepository.resolver(id, estado, "Usuario autorizador") };
  } catch (error) {
    return handleError(error);
  }
}

export async function guardarParametroViaticoAction(p: IParametroViatico): Promise<ActionResult<IParametroViatico>> {
  try {
    return { success: true, data: await viaticoRepository.guardarParametro(p) };
  } catch (error) {
    return handleError(error);
  }
}
