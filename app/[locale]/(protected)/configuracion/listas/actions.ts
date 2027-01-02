"use server";

import { guardarListaAction } from "@/server/domains/configuracion/listas";

export async function guardarListaServerAction(clave: string, ids: number[]) {
  return guardarListaAction(clave, ids);
}
