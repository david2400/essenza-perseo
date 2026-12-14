"use server";

import { handleError } from "@/server/lib/handlers";
import type { ActionResult } from "@/server/lib/types/action.type";
import { nominaElectronicaRepository } from "./repository";
import type { IDocumentoNel } from "./types";

export async function transmitirNelAction(): Promise<ActionResult<IDocumentoNel[]>> {
  try {
    return { success: true, data: await nominaElectronicaRepository.transmitir() };
  } catch (error) {
    return handleError(error);
  }
}
