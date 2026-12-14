"use server";

import { guardarNovedadAction, anularNovedadAction, validarPlanoDdnAction, cargarPlanoDdnAction } from "@/server/domains/nomina/novedades";
import type { INovedad, INovedadForm, IPlanoDdnFila } from "@/server/domains/nomina/novedades";

export async function guardarNovedadServerAction(f: INovedadForm) {
  return guardarNovedadAction(f);
}

export async function anularNovedadServerAction(id: number) {
  return anularNovedadAction(id);
}

export async function validarPlanoDdnServerAction(contenido: string, separador: string) {
  return validarPlanoDdnAction(contenido, separador);
}

export async function cargarPlanoDdnServerAction(filas: IPlanoDdnFila[]) {
  return cargarPlanoDdnAction(filas);
}
