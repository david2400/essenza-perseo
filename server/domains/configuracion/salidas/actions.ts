"use server";

import { handleError } from "@/server/lib/handlers";
import type { ActionResult } from "@/server/lib/types/action.type";
import { salidaRepository } from "./repository";
import type { IPerfilEmpresa, IPerfilSalidas, IPerfilUnidad } from "./types";

export async function guardarPerfilEmpresaAction(perfil: IPerfilEmpresa): Promise<ActionResult<IPerfilSalidas>> {
  try {
    return { success: true, data: await salidaRepository.guardarEmpresa(perfil) };
  } catch (error) {
    return handleError(error);
  }
}

export async function guardarPerfilUnidadAction(id: number, perfil: IPerfilUnidad): Promise<ActionResult<IPerfilSalidas>> {
  try {
    return { success: true, data: await salidaRepository.guardarUnidad(id, perfil) };
  } catch (error) {
    return handleError(error);
  }
}
