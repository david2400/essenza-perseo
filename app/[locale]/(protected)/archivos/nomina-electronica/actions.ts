"use server";

import { transmitirNelAction } from "@/server/domains/archivos/nomina-electronica";
import type { IDocumentoNel } from "@/server/domains/archivos/nomina-electronica";

export async function transmitirNelServerAction() {
  return transmitirNelAction();
}
