"use server";

import {
  anularNovedadAction,
  detalleNovedadAction,
  finLicenciaAction,
  guardarNovedadAction,
  planoDescuentosAction,
  previsualizarNovedadAction,
  prorrogablesAction,
  terminarNovedadAction,
  type INovedadDatos,
  type IPlanoDatos,
} from "@/server/domains/nomina/novedades";

export async function detalleNovedadServerAction(id: number) {
  return detalleNovedadAction(id);
}

export async function previsualizarNovedadServerAction(f: INovedadDatos, id: number | null) {
  return previsualizarNovedadAction(f, id);
}

export async function guardarNovedadServerAction(f: INovedadDatos, id: number | null) {
  return guardarNovedadAction(f, id);
}

export async function anularNovedadServerAction(id: number) {
  return anularNovedadAction(id);
}

export async function terminarNovedadServerAction(id: number) {
  return terminarNovedadAction(id);
}

export async function prorrogablesServerAction(empleadoId: number, fecha: string) {
  return prorrogablesAction(empleadoId, fecha);
}

export async function finLicenciaServerAction(empleadoId: number, inicio: string) {
  return finLicenciaAction(empleadoId, inicio);
}

export async function planoDescuentosServerAction(p: IPlanoDatos, cargar: boolean) {
  return planoDescuentosAction(p, cargar);
}
