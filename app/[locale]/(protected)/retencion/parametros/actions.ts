"use server";

import { guardarParametrosRetencionAction } from "@/server/domains/retencion/parametros";
import type { IParametrosRetencion } from "@/server/domains/retencion/parametros";

export async function guardarParametrosRetencionServerAction(p: IParametrosRetencion) {
  return guardarParametrosRetencionAction(p);
}
