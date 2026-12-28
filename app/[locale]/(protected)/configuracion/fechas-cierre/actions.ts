"use server";

import { fechasCierreAction, guardarFechasCierreAction, siguienteInicioCierreAction, type IFiltroCierre, type INuevaVentana } from "@/server/domains/configuracion/fechas-cierre";

export async function fechasCierreServerAction(f: IFiltroCierre) {
  return fechasCierreAction(f);
}
export async function siguienteInicioCierreServerAction(jornadaId: number, anio: number) {
  return siguienteInicioCierreAction(jornadaId, anio);
}
export async function guardarFechasCierreServerAction(jornadaId: number, anio: number, filas: INuevaVentana[]) {
  return guardarFechasCierreAction(jornadaId, anio, filas);
}
