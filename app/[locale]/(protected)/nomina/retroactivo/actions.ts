"use server";

import { ajustarSalarioRetroAction, grabarRetroactivoAction, guardarEquivalenciasRetroAction, simularRetroactivoAction } from "@/server/domains/nomina/retroactivo";
import type { IEquivalenciaRetro, ISolicitudRetro } from "@/server/domains/nomina/retroactivo";

export async function guardarEquivalenciasRetroServerAction(eqs: IEquivalenciaRetro[]) {
  return guardarEquivalenciasRetroAction(eqs);
}
export async function simularRetroactivoServerAction(s: ISolicitudRetro) {
  return simularRetroactivoAction(s);
}
export async function ajustarSalarioRetroServerAction(s: ISolicitudRetro) {
  return ajustarSalarioRetroAction(s);
}
export async function grabarRetroactivoServerAction(s: ISolicitudRetro) {
  return grabarRetroactivoAction(s);
}
