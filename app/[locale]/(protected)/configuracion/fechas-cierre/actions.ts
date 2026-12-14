"use server";

import { fechasCierreAction, guardarFechasCierreAction, copiarFechasCierreAction } from "@/server/domains/configuracion/fechas-cierre";
import type { IFechaCierre } from "@/server/domains/configuracion/fechas-cierre";

export async function fechasCierreServerAction(anio: number) {
  return fechasCierreAction(anio);
}

export async function guardarFechasCierreServerAction(anio: number, fechas: IFechaCierre[]) {
  return guardarFechasCierreAction(anio, fechas);
}

export async function copiarFechasCierreServerAction(anio: number) {
  return copiarFechasCierreAction(anio);
}
