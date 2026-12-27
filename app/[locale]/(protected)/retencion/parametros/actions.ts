"use server";

import {
  agregarRangosRetencionAction,
  crearParametrosRetencionAction,
  eliminarParametrosRetencionAction,
  eliminarRangoRetencionAction,
  eliminarRangosAnioRetencionAction,
  guardarParametrosRetencionAction,
  type INuevoRango,
  type IParametrosRetencion,
} from "@/server/domains/retencion/parametros";

export async function crearParametrosRetencionServerAction(p: IParametrosRetencion) {
  return crearParametrosRetencionAction(p);
}
export async function guardarParametrosRetencionServerAction(p: IParametrosRetencion) {
  return guardarParametrosRetencionAction(p);
}
export async function eliminarParametrosRetencionServerAction(anio: number) {
  return eliminarParametrosRetencionAction(anio);
}
export async function agregarRangosRetencionServerAction(anio: number, rangos: INuevoRango[]) {
  return agregarRangosRetencionAction(anio, rangos);
}
export async function eliminarRangoRetencionServerAction(id: number) {
  return eliminarRangoRetencionAction(id);
}
export async function eliminarRangosAnioRetencionServerAction(anio: number) {
  return eliminarRangosAnioRetencionAction(anio);
}
