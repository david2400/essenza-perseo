"use server";

import { guardarDeduccionAction, resolverDeduccionAction } from "@/server/domains/retencion/deducciones";
import type { IDeduccionForm, IDeduccionFuncionario } from "@/server/domains/retencion/deducciones";

export async function guardarDeduccionServerAction(f: IDeduccionForm) {
  return guardarDeduccionAction(f);
}

export async function resolverDeduccionServerAction(empleadoId: number, aprobar: boolean) {
  return resolverDeduccionAction(empleadoId, aprobar);
}
