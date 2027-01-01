"use server";

import {
  buscarProfesionesAction, ciudadesPaisAction, getEmpleadosBuscadorAction, guardarConyugeAction, guardarEmpleadoAction, guardarEstudioAction, guardarFotoEmpleadoAction, guardarPersonaACargoAction, guardarProfesionesAction, inactivarFamiliarAction,
} from "@/server/domains/gestion-humana/empleados";
import type { IConyugeForm, IEmpleadoForm, IEstudioForm, IPersonaACargoForm } from "@/server/domains/gestion-humana/empleados";
import { buscarAspiranteAprobadoAction } from "@/server/domains/gestion-humana/aspirantes";

export async function guardarEmpleadoServerAction(datos: IEmpleadoForm, id?: number) {
  return guardarEmpleadoAction(datos, id);
}

export async function getEmpleadosBuscadorServerAction() {
  return getEmpleadosBuscadorAction();
}

export async function guardarFotoEmpleadoServerAction(empleadoId: number, datos: FormData) {
  return guardarFotoEmpleadoAction(empleadoId, datos);
}

export async function buscarAspiranteAprobadoServerAction(cedula: string) {
  return buscarAspiranteAprobadoAction(cedula);
}

export async function guardarProfesionesServerAction(empleadoId: number, codigos: string[]) {
  return guardarProfesionesAction(empleadoId, codigos);
}

export async function guardarPersonaACargoServerAction(empleadoId: number, datos: IPersonaACargoForm, id?: number) {
  return guardarPersonaACargoAction(empleadoId, datos, id);
}

export async function guardarConyugeServerAction(empleadoId: number, datos: IConyugeForm, id?: number) {
  return guardarConyugeAction(empleadoId, datos, id);
}

export async function guardarEstudioServerAction(empleadoId: number, datos: IEstudioForm, id?: number) {
  return guardarEstudioAction(empleadoId, datos, id);
}

export async function inactivarFamiliarServerAction(empleadoId: number, recurso: "dependents" | "spouses" | "education", id: number) {
  return inactivarFamiliarAction(empleadoId, recurso, id);
}

export async function buscarProfesionesServerAction(texto: string) {
  return buscarProfesionesAction(texto);
}

export async function ciudadesPaisServerAction(pais: string) {
  return ciudadesPaisAction(pais);
}
