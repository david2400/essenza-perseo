"use server";

import { actualizarServicioAction, asignarPersonalServicioAction, crearServicioAction, quitarServicioEmpleadoAction } from "@/server/domains/organizacion/servicios";

export async function crearServicioServerAction(nombre: string, activo = true) {
  return crearServicioAction(nombre, activo);
}
export async function actualizarServicioServerAction(id: number, cambios: { nombre?: string; activo?: boolean }) {
  return actualizarServicioAction(id, cambios);
}
export async function asignarPersonalServicioServerAction(empleadoId: number, servicioId: number) {
  return asignarPersonalServicioAction(empleadoId, servicioId);
}
export async function quitarServicioEmpleadoServerAction(empleadoId: number) {
  return quitarServicioEmpleadoAction(empleadoId);
}
