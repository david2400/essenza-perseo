"use server";

import {
  actualizarGrupoConceptosAction,
  crearDistribucionAction,
  crearGrupoConceptosAction,
  grupoConceptosAction,
  guardarPlanCuentasAction,
  inactivarDistribucionAction,
  inactivarPlanCuentasAction,
  planCuentasAction,
  type INuevaDistribucion,
  type IPlanCuentasForm,
} from "@/server/domains/contabilidad/catalogos";

export async function planCuentasServerAction(codigo: number) {
  return planCuentasAction(codigo);
}
export async function guardarPlanCuentasServerAction(codigo: number | null, d: IPlanCuentasForm) {
  return guardarPlanCuentasAction(codigo, d);
}
export async function inactivarPlanCuentasServerAction(codigo: number) {
  return inactivarPlanCuentasAction(codigo);
}
export async function grupoConceptosServerAction(codigo: number) {
  return grupoConceptosAction(codigo);
}
export async function crearGrupoConceptosServerAction(codigo: number, nombre: string) {
  return crearGrupoConceptosAction(codigo, nombre);
}
export async function actualizarGrupoConceptosServerAction(codigo: number, nombre: string, activo: boolean) {
  return actualizarGrupoConceptosAction(codigo, nombre, activo);
}
export async function crearDistribucionServerAction(d: INuevaDistribucion) {
  return crearDistribucionAction(d);
}
export async function inactivarDistribucionServerAction(id: number) {
  return inactivarDistribucionAction(id);
}
