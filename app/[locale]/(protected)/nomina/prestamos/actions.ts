"use server";

import { abrirPrestamoAction, cancelarPrestamoAction, movimientosPrestamoAction, prestamosEmpleadoAction, type INuevoPrestamo } from "@/server/domains/nomina/prestamos";

export async function prestamosEmpleadoServerAction(empleadoId: number) {
  return prestamosEmpleadoAction(empleadoId);
}
export async function movimientosPrestamoServerAction(prestamoId: number) {
  return movimientosPrestamoAction(prestamoId);
}
export async function abrirPrestamoServerAction(contratoId: number, p: INuevoPrestamo) {
  return abrirPrestamoAction(contratoId, p);
}
export async function cancelarPrestamoServerAction(prestamoId: number, fecha: string) {
  return cancelarPrestamoAction(prestamoId, fecha);
}
