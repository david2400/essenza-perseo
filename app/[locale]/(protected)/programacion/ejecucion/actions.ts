"use server";

import { consultarEjecucionAction, voBoFinalAction, type IFiltroEjecucion, type Quincena } from "@/server/domains/programacion/ejecucion";

export async function consultarEjecucionServerAction(f: IFiltroEjecucion) {
  return consultarEjecucionAction(f);
}
export async function voBoFinalServerAction(anio: number, mes: number, empleadoIds: number[], quincena: Quincena, quitar: boolean) {
  return voBoFinalAction(anio, mes, empleadoIds, quincena, quitar);
}
