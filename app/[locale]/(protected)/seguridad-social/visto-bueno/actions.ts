"use server";

import {
  aprobarBorradorAction,
  copiarLineaBorradorAction,
  crearLineaBorradorAction,
  desaprobarBorradorAction,
  detalleEmpleadoPilaAction,
  eliminarBorradorAction,
  empleadosPilaAction,
  guardarBorradorLineaAction,
} from "@/server/domains/seguridad-social/borradores";

export async function empleadosPilaServerAction(anio: number, mes: number) {
  return empleadosPilaAction(anio, mes);
}
export async function detalleEmpleadoPilaServerAction(anio: number, mes: number, empleadoId: number) {
  return detalleEmpleadoPilaAction(anio, mes, empleadoId);
}
export async function guardarBorradorLineaServerAction(anio: number, mes: number, empleadoId: number, lineaId: number, campos: Record<string, string>) {
  return guardarBorradorLineaAction(anio, mes, empleadoId, lineaId, campos);
}
export async function crearLineaBorradorServerAction(anio: number, mes: number, empleadoId: number, campos: Record<string, string>) {
  return crearLineaBorradorAction(anio, mes, empleadoId, campos);
}
export async function copiarLineaBorradorServerAction(anio: number, mes: number, empleadoId: number, lineaId: number) {
  return copiarLineaBorradorAction(anio, mes, empleadoId, lineaId);
}
export async function eliminarBorradorServerAction(id: number) {
  return eliminarBorradorAction(id);
}
export async function aprobarBorradorServerAction(id: number) {
  return aprobarBorradorAction(id);
}
export async function desaprobarBorradorServerAction(id: number) {
  return desaprobarBorradorAction(id);
}
