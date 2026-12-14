"use server";

import { handleError } from "@/server/lib/handlers";
import type { ActionResult } from "@/server/lib/types/action.type";
import { vinculacionRepository } from "./repository";
import type { IVinculacion } from "./types";

export async function crearVinculacionAction(v: Omit<IVinculacion, "id" | "estado">): Promise<ActionResult<IVinculacion>> {
  try {
    return { success: true, data: await vinculacionRepository.crear(v) };
  } catch (error) {
    return handleError(error);
  }
}
