"use server";

import { horasEjecucionAction, type IFiltroHorasEjecucion } from "@/server/domains/informes/horas-ejecucion";

export async function horasEjecucionServerAction(f: IFiltroHorasEjecucion) {
  return horasEjecucionAction(f);
}
