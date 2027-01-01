"use server";

import {
  anularPrestamoAction,
  anularPrestamoAnteriorAction,
  pagosPrestamoAction,
  prestamosEmpleadoAction,
  previsualizarPrestamoAction,
  registrarPrestamoAction,
  terminarPrestamoAction,
  type INuevoPrestamo,
} from "@/server/domains/nomina/prestamos";

export async function prestamosEmpleadoServerAction(empleadoId: number) {
  return prestamosEmpleadoAction(empleadoId);
}
export async function pagosPrestamoServerAction(id: number) {
  return pagosPrestamoAction(id);
}
export async function previsualizarPrestamoServerAction(p: INuevoPrestamo) {
  return previsualizarPrestamoAction(p);
}
export async function registrarPrestamoServerAction(p: INuevoPrestamo) {
  return registrarPrestamoAction(p);
}
export async function anularPrestamoServerAction(id: number) {
  return anularPrestamoAction(id);
}
export async function terminarPrestamoServerAction(id: number) {
  return terminarPrestamoAction(id);
}
export async function anularPrestamoAnteriorServerAction(id: number, fecha: string) {
  return anularPrestamoAnteriorAction(id, fecha);
}
