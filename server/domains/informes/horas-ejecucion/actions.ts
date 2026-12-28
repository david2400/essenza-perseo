"use server";

import { handleError } from "@/server/lib/handlers";
import type { ActionResult } from "@/server/lib/types/action.type";
import { horasEjecucionRepository } from "./repository";
import type { IFiltroHorasEjecucion, IReporteHorasEjecucion } from "./types";

export async function horasEjecucionAction(f: IFiltroHorasEjecucion): Promise<ActionResult<IReporteHorasEjecucion>> {
  try {
    return { success: true, data: await horasEjecucionRepository.obtener(f) };
  } catch (error) {
    return handleError(error);
  }
}
