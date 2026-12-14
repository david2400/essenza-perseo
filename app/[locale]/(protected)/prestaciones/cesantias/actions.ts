"use server";

import { generarCesantiasAction } from "@/server/domains/prestaciones/cesantias";

export async function generarCesantiasServerAction(anio: number) {
  return generarCesantiasAction(anio);
}
