"use server";

import { anularAnticipoAction, cesantiasEmpleadoAction, registrarAnticipoAction } from "@/server/domains/prestaciones/anticipos";
import type { INuevoAnticipo } from "@/server/domains/prestaciones/anticipos";

export async function cesantiasEmpleadoServerAction(empleadoId: number) {
  return cesantiasEmpleadoAction(empleadoId);
}
export async function registrarAnticipoServerAction(empleadoId: number, a: INuevoAnticipo) {
  return registrarAnticipoAction(empleadoId, a);
}
export async function anularAnticipoServerAction(empleadoId: number, controlId: number) {
  return anularAnticipoAction(empleadoId, controlId);
}
