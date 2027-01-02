"use server";

import { handleError } from "@/server/lib/handlers";
import type { ActionResult } from "@/server/lib/types/action.type";
import { reglaEmpresaRepository } from "./repository";
import type { IReglasEmpresa } from "./types";

export async function reglasEmpresaAction(mes: string): Promise<ActionResult<IReglasEmpresa>> {
  try {
    return { success: true, data: await reglaEmpresaRepository.consultar(mes) };
  } catch (error) {
    return handleError(error);
  }
}

export async function guardarReglasEmpresaAction(mes: string, valores: Record<string, string>): Promise<ActionResult<IReglasEmpresa>> {
  try {
    return { success: true, data: await reglaEmpresaRepository.guardar(mes, valores) };
  } catch (error) {
    return handleError(error);
  }
}
