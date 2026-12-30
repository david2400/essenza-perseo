"use server";

import {
  actualizarContratoAction,
  generarOtroSiAction,
  retirarEmpleadoAction,
  vacacionesPendientesAction,
  validarRetiroAction,
} from "@/server/domains/gestion-humana/contratos";
import type { IOtroSi, IRetiro } from "@/server/domains/gestion-humana/contratos";

export async function generarOtroSiServerAction(p: IOtroSi) {
  return generarOtroSiAction(p);
}

export async function actualizarContratoServerAction(p: IOtroSi) {
  return actualizarContratoAction(p);
}

export async function validarRetiroServerAction(contratoId: number) {
  return validarRetiroAction(contratoId);
}

export async function vacacionesPendientesServerAction(empleadoId: number, hasta: string) {
  return vacacionesPendientesAction(empleadoId, hasta);
}

export async function retirarEmpleadoServerAction(p: IRetiro) {
  return retirarEmpleadoAction(p);
}
