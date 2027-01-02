"use server";

import { guardarReglasEmpresaAction, reglasEmpresaAction } from "@/server/domains/configuracion/reglas";

export async function reglasEmpresaServerAction(mes: string) {
  return reglasEmpresaAction(mes);
}

export async function guardarReglasEmpresaServerAction(mes: string, valores: Record<string, string>) {
  return guardarReglasEmpresaAction(mes, valores);
}
