"use server";

import { anularAnticipoAction, cesantiasEmpleadoAction, impresionAnticipoAction, memorandoAnticipoAction, registrarAnticipoAction } from "@/server/domains/prestaciones/anticipos";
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
export async function memorandoAnticipoServerAction(empleadoId: number, motivo: string, valor: number) {
  return memorandoAnticipoAction(empleadoId, motivo, valor);
}
export async function impresionAnticipoServerAction(empleadoId: number, controlId: number) {
  return impresionAnticipoAction(empleadoId, controlId);
}
