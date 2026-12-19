"use server";

import {
  cargarInhabilidadAction,
  eliminarInhabilidadAction,
  listarInhabilidadesAction,
  urlInhabilidadAction,
  type IFiltroInhabilidades,
  type IInhabilidad,
} from "@/server/domains/gestion-humana/inhabilidades";

export async function listarInhabilidadesServerAction(f: IFiltroInhabilidades) {
  return listarInhabilidadesAction(f);
}
export async function cargarInhabilidadServerAction(datos: FormData) {
  return cargarInhabilidadAction(datos);
}
export async function urlInhabilidadServerAction(r: Pick<IInhabilidad, "id" | "empleadoId">) {
  return urlInhabilidadAction(r);
}
export async function eliminarInhabilidadServerAction(r: Pick<IInhabilidad, "id" | "empleadoId">) {
  return eliminarInhabilidadAction(r);
}
