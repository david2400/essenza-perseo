"use server";

import { handleError } from "@/server/lib/handlers";
import type { ActionResult } from "@/server/lib/types/action.type";
import { listaEmpresaRepository } from "./repository";
import type { IListasEmpresa } from "./types";

export async function guardarListaAction(clave: string, ids: number[]): Promise<ActionResult<IListasEmpresa>> {
  try {
    return { success: true, data: await listaEmpresaRepository.guardar(clave, ids) };
  } catch (error) {
    return handleError(error);
  }
}
