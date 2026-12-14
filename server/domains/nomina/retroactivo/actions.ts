"use server";

import { handleError } from "@/server/lib/handlers";
import type { ActionResult } from "@/server/lib/types/action.type";
import { retroactivoRepository } from "./repository";
import type { IRetroactivoFila, IRetroactivoForm } from "./types";

export async function previsualizarRetroactivoAction(f: IRetroactivoForm): Promise<ActionResult<IRetroactivoFila[]>> {
  try {
    return { success: true, data: await retroactivoRepository.previsualizar(f) };
  } catch (error) {
    return handleError(error);
  }
}

export async function aplicarRetroactivoAction(f: IRetroactivoForm): Promise<ActionResult<number>> {
  try {
    return { success: true, data: await retroactivoRepository.aplicar(f) };
  } catch (error) {
    return handleError(error);
  }
}
