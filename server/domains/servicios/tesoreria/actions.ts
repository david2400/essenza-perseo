"use server";

import { handleError } from "@/server/lib/handlers";
import type { ActionResult } from "@/server/lib/types/action.type";
import { pagoTesoreriaRepository } from "./repository";
import type { IPagoTesoreria, IPagoTesoreriaForm } from "./types";

export async function guardarPagoTesoreriaAction(f: IPagoTesoreriaForm): Promise<ActionResult<IPagoTesoreria>> {
  try {
    return { success: true, data: await pagoTesoreriaRepository.guardar(f) };
  } catch (error) {
    return handleError(error);
  }
}

export async function estadoPagoTesoreriaAction(id: number, estado: "A" | "I"): Promise<ActionResult<void>> {
  try {
    await pagoTesoreriaRepository.cambiarEstado(id, estado);
    return { success: true, data: undefined };
  } catch (error) {
    return handleError(error);
  }
}
