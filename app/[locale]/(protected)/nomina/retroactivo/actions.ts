"use server";

import { previsualizarRetroactivoAction, aplicarRetroactivoAction } from "@/server/domains/nomina/retroactivo";
import type { IRetroactivoFila, IRetroactivoForm } from "@/server/domains/nomina/retroactivo";

export async function previsualizarRetroactivoServerAction(f: IRetroactivoForm) {
  return previsualizarRetroactivoAction(f);
}

export async function aplicarRetroactivoServerAction(f: IRetroactivoForm) {
  return aplicarRetroactivoAction(f);
}
