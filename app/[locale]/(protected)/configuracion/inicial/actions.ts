"use server";

import { copiarConfiguracionAction } from "@/server/domains/configuracion/inicial";

export async function copiarConfiguracionServerAction(empresaId: number | null) {
  return copiarConfiguracionAction(empresaId);
}
