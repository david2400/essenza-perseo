"use server";

import { crearVinculacionAction } from "@/server/domains/gestion-humana/vinculaciones";
import type { IVinculacion } from "@/server/domains/gestion-humana/vinculaciones";

export async function crearVinculacionServerAction(v: Omit<IVinculacion, "id" | "estado">) {
  return crearVinculacionAction(v);
}
