"use server";

import { handleError } from "@/server/lib/handlers";
import type { ActionResult } from "@/server/lib/types/action.type";
import { parametroNominaRepository } from "./repository";
import type { IParametroNomina, IParametrosAnio } from "./types";

export async function guardarParametrosNominaAction(anio: number, parametros: IParametroNomina[]): Promise<ActionResult<IParametrosAnio>> {
  try {
    return { success: true, data: await parametroNominaRepository.guardar(anio, parametros) };
  } catch (error) {
    return handleError(error);
  }
}
