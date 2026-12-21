"use server";

import {
  empleadosDotacionAction,
  tallasEmpleadoAction,
  guardarTallasAction,
  eliminarTallasAction,
  validarCargueTallasAction,
  cargarTallasAction,
} from "@/server/domains/dotacion/tallas";
import type { IFilaCargueTallas } from "@/server/domains/dotacion/tallas";

export async function empleadosDotacionServerAction(unidadId: number | null, areaId: number | null) {
  return empleadosDotacionAction(unidadId, areaId);
}
export async function tallasEmpleadoServerAction(empleadoId: number) {
  return tallasEmpleadoAction(empleadoId);
}
export async function guardarTallasServerAction(empleadoId: number, recibeDotacion: boolean, tallas: { tipoArticuloId: number; talla: string }[]) {
  return guardarTallasAction(empleadoId, recibeDotacion, tallas);
}
export async function eliminarTallasServerAction(empleadoId: number) {
  return eliminarTallasAction(empleadoId);
}
export async function validarCargueTallasServerAction(contenido: string, separador: "," | ";") {
  return validarCargueTallasAction(contenido, separador);
}
export async function cargarTallasServerAction(filas: IFilaCargueTallas[]) {
  return cargarTallasAction(filas);
}
