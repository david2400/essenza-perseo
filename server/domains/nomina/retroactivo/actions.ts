"use server";

import { handleError } from "@/server/lib/handlers";
import type { ActionResult } from "@/server/lib/types/action.type";
import { retroactivoRepository as r } from "./repository";
import type { IEquivalenciaRetro, IResultadoRetro, ISimulacionRetro, ISolicitudRetro } from "./types";

async function ejecutar<T>(fn: () => Promise<T>): Promise<ActionResult<T>> {
  try {
    return { success: true, data: await fn() };
  } catch (error) {
    return handleError(error);
  }
}

export async function guardarEquivalenciasRetroAction(eqs: IEquivalenciaRetro[]): Promise<ActionResult<IEquivalenciaRetro[]>> {
  return ejecutar(() => r.guardarEquivalencias(eqs));
}
export async function simularRetroactivoAction(s: ISolicitudRetro): Promise<ActionResult<ISimulacionRetro>> {
  return ejecutar(() => r.simular(s));
}
export async function ajustarSalarioRetroAction(s: ISolicitudRetro): Promise<ActionResult<IResultadoRetro>> {
  return ejecutar(() => r.ajustarSalario(s));
}
export async function grabarRetroactivoAction(s: ISolicitudRetro): Promise<ActionResult<IResultadoRetro>> {
  return ejecutar(() => r.grabar(s));
}
