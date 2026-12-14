"use server";

import { generarPrimasAction } from "@/server/domains/prestaciones/primas";

export async function generarPrimasServerAction(anio: number, semestre: number) {
  return generarPrimasAction(anio, semestre);
}
