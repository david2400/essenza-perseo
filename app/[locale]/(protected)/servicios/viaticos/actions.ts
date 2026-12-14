"use server";

import { solicitarViaticoAction, resolverViaticoAction, guardarParametroViaticoAction } from "@/server/domains/servicios/viaticos";
import type { IParametroViatico, ISolicitudViatico, ISolicitudViaticoForm } from "@/server/domains/servicios/viaticos";

export async function solicitarViaticoServerAction(f: ISolicitudViaticoForm) {
  return solicitarViaticoAction(f);
}

export async function resolverViaticoServerAction(id: number, estado: "Confirmada" | "Rechazada") {
  return resolverViaticoAction(id, estado);
}

export async function guardarParametroViaticoServerAction(p: IParametroViatico) {
  return guardarParametroViaticoAction(p);
}
