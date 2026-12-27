"use server";

import { aprobarVoBoAction, consultarVoBoAction, quitarVoBoAction, type IFiltroVoBo } from "@/server/domains/programacion/visto-bueno";

export async function consultarVoBoServerAction(f: IFiltroVoBo) {
  return consultarVoBoAction(f);
}
export async function aprobarVoBoServerAction(anio: number, mes: number, empleadoIds: number[]) {
  return aprobarVoBoAction(anio, mes, empleadoIds);
}
export async function quitarVoBoServerAction(anio: number, mes: number, empleadoIds: number[]) {
  return quitarVoBoAction(anio, mes, empleadoIds);
}
