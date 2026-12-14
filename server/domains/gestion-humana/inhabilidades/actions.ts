"use server";

import { handleError } from "@/server/lib/handlers";
import type { ActionResult } from "@/server/lib/types/action.type";
import { inhabilidadRepository } from "./repository";
import type { IInhabilidad, IInhabilidadForm } from "./types";

export async function registrarInhabilidadAction(form: IInhabilidadForm): Promise<ActionResult<IInhabilidad>> {
  try {
    // El usuario real sale de la sesión cuando exista el endpoint en perseo_java.
    return { success: true, data: await inhabilidadRepository.registrar(form, "Usuario actual") };
  } catch (error) {
    return handleError(error);
  }
}
