"use server";

import { guardarDiasMenuAction, autorizarMenuAction, eliminarAutorizadoMenuAction, entregarMenuAction, grabarNovedadesMenuAction } from "@/server/domains/servicios/vale-menu";
import type { IAutorizadoMenu, IEntregaMenu } from "@/server/domains/servicios/vale-menu";

export async function guardarDiasMenuServerAction(dias: string[]) {
  return guardarDiasMenuAction(dias);
}

export async function autorizarMenuServerAction(empleadoId: number, vlrEmpleado: number) {
  return autorizarMenuAction(empleadoId, vlrEmpleado);
}

export async function eliminarAutorizadoMenuServerAction(id: number) {
  return eliminarAutorizadoMenuAction(id);
}

export async function entregarMenuServerAction(cedula: string, fecha: string) {
  return entregarMenuAction(cedula, fecha);
}

export async function grabarNovedadesMenuServerAction(desde: string, hasta: string) {
  return grabarNovedadesMenuAction(desde, hasta);
}
