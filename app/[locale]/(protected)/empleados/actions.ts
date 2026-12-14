"use server";

import { guardarEmpleadoAction } from "@/server/domains/gestion-humana/empleados";
import type { IEmpleadoForm } from "@/server/domains/gestion-humana/empleados";
import { buscarAspiranteAprobadoAction } from "@/server/domains/gestion-humana/aspirantes";

export async function guardarEmpleadoServerAction(datos: IEmpleadoForm, id?: number) {
  return guardarEmpleadoAction(datos, id);
}

export async function buscarAspiranteAprobadoServerAction(cedula: string) {
  return buscarAspiranteAprobadoAction(cedula);
}
