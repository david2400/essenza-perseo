"use server";

import { ejecutarAccionContableAction, pasarASiesaAction } from "@/server/domains/archivos/contables";
import type { IAccionContable, ILogContable } from "@/server/domains/archivos/contables";

export async function ejecutarAccionContableServerAction(id: string) {
  return ejecutarAccionContableAction(id);
}

export async function pasarASiesaServerAction() {
  return pasarASiesaAction();
}
