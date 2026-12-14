"use server";

import { detalleNominaAction, generarPrenominaAction } from "@/server/domains/nomina/prenomina";
import type { IDetalleNomina, IPrenominaFila } from "@/server/domains/nomina/prenomina";

export async function detalleNominaServerAction(empleadoId: number) {
  return detalleNominaAction(empleadoId);
}

export async function generarPrenominaServerAction() {
  return generarPrenominaAction();
}
