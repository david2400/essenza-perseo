"use server";

import { aprobarEstudioAction, detalleActualizacionAction, marcarActualizacionAplicadaAction } from "@/server/domains/gestion-humana/actualizaciones";

export async function detalleActualizacionServerAction(id: number, cedula: string) {
  return detalleActualizacionAction(id, cedula);
}
export async function marcarActualizacionAplicadaServerAction(id: number) {
  return marcarActualizacionAplicadaAction(id);
}
export async function aprobarEstudioServerAction(empleadoId: number, estudioId: number) {
  return aprobarEstudioAction(empleadoId, estudioId);
}
