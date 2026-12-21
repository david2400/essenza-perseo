"use server";

import { archivoPilaAction, cerrarPilaAction, consultarPilaAction, generarPilaAction, unidadesPilaAction } from "@/server/domains/seguridad-social/pila";

export async function consultarPilaServerAction(anio: number, mes: number, unidadId: number | null) {
  return consultarPilaAction(anio, mes, unidadId);
}
export async function generarPilaServerAction(anio: number, mes: number, unidadId: number) {
  return generarPilaAction(anio, mes, unidadId);
}
export async function cerrarPilaServerAction(anio: number, mes: number, unidadId: number) {
  return cerrarPilaAction(anio, mes, unidadId);
}
export async function archivoPilaServerAction(anio: number, mes: number, unidadId: number | null) {
  return archivoPilaAction(anio, mes, unidadId);
}
export async function unidadesPilaServerAction() {
  return unidadesPilaAction();
}
