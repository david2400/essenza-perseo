"use server";

import { asignarPersonalServicioAction, cambiarEstadoAsignacionAction } from "@/server/domains/organizacion/servicios";

export async function asignarPersonalServicioServerAction(servicio: string, empleadoId: number) {
  return asignarPersonalServicioAction(servicio, empleadoId);
}

export async function cambiarEstadoAsignacionServerAction(id: number, estado: "A" | "I") {
  return cambiarEstadoAsignacionAction(id, estado);
}
