"use server";

import { planoEmbargosAction } from "@/server/domains/archivos/embargos";

export async function planoEmbargosServerAction(anio: number, mes: number) {
  return planoEmbargosAction(anio, mes);
}
