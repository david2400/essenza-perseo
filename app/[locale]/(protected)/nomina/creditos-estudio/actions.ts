"use server";

import { crearCreditoEstudioAction } from "@/server/domains/nomina/creditos";
import type { ICreditoEstudio } from "@/server/domains/nomina/creditos";

export async function crearCreditoEstudioServerAction(f: Pick<ICreditoEstudio, "empleadoId" | "programa" | "valor" | "tasa" | "plazo" | "fechaInicio" | "frecuencia">) {
  return crearCreditoEstudioAction(f);
}
