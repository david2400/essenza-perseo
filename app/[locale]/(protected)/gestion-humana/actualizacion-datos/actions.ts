"use server";

import { resolverActualizacionAction } from "@/server/domains/gestion-humana/actualizaciones";

export async function resolverActualizacionServerAction(id: number, aprobar: boolean) {
  return resolverActualizacionAction(id, aprobar);
}
