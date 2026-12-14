"use server";

import { ajustarAporteAction, darVoBoBorradorAction } from "@/server/domains/seguridad-social/borradores";
import type { IBorradorPila, IRegistroAporte } from "@/server/domains/seguridad-social/borradores";

export async function ajustarAporteServerAction(id: number, registro: IRegistroAporte) {
  return ajustarAporteAction(id, registro);
}

export async function darVoBoBorradorServerAction(id: number) {
  return darVoBoBorradorAction(id);
}
