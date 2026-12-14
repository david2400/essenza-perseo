"use server";

import { avanzarPeriodoAction, anularPeriodoAction } from "@/server/domains/nomina/periodos";
import type { IPeriodo } from "@/server/domains/nomina/periodos";

export async function avanzarPeriodoServerAction(id: number) {
  return avanzarPeriodoAction(id);
}

export async function anularPeriodoServerAction(id: number) {
  return anularPeriodoAction(id);
}
