"use server";

import { generarTransferenciaAction } from "@/server/domains/archivos/transferencias";
import type { ITransferenciaBanco } from "@/server/domains/archivos/transferencias";

export async function generarTransferenciaServerAction(banco: string) {
  return generarTransferenciaAction(banco);
}
