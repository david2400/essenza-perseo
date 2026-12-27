"use server";

import {
  calendarioMenuAction,
  autorizarMenuAction,
  anularValeMenuAction,
  categoriaMenuAction,
  entregarMenuAction,
  cancelarEntregaMenuAction,
  guardarParametroMenuAction,
  inactivarParametroMenuAction,
  causarMenuAction,
  externosMenuAction,
  reporteEntregasMenuAction,
  reporteExternosMenuAction,
  centrosNovedadesMenuAction,
  subcentrosNovedadesMenuAction,
  consultarNovedadesMenuAction,
  grabarNovedadesMenuAction,
} from "@/server/domains/servicios/vale-menu";
import type { IFiltroNovedadesMenu, IParametroContableMenu } from "@/server/domains/servicios/vale-menu";

export async function calendarioMenuServerAction(empleadoId: number, anio: number, mes: number) {
  return calendarioMenuAction(empleadoId, anio, mes);
}
export async function autorizarMenuServerAction(empleadoId: number, fechas: string[], centro: string, subcentro: string, observacion: string, anio: number, mes: number) {
  return autorizarMenuAction(empleadoId, fechas, centro, subcentro, observacion, anio, mes);
}
export async function anularValeMenuServerAction(id: number, empleadoId: number, anio: number, mes: number) {
  return anularValeMenuAction(id, empleadoId, anio, mes);
}
export async function categoriaMenuServerAction(empleadoId: number) {
  return categoriaMenuAction(empleadoId);
}
export async function entregarMenuServerAction(empleadoId: number, fecha: string | null) {
  return entregarMenuAction(empleadoId, fecha);
}
export async function cancelarEntregaMenuServerAction(id: number) {
  return cancelarEntregaMenuAction(id);
}
export async function guardarParametroMenuServerAction(p: IParametroContableMenu) {
  return guardarParametroMenuAction(p);
}
export async function inactivarParametroMenuServerAction(id: number) {
  return inactivarParametroMenuAction(id);
}
export async function causarMenuServerAction(desde: string, hasta: string) {
  return causarMenuAction(desde, hasta);
}
export async function externosMenuServerAction(desde: string, hasta: string) {
  return externosMenuAction(desde, hasta);
}
export async function reporteEntregasMenuServerAction(meses: number[], fecha: string | null) {
  return reporteEntregasMenuAction(meses, fecha);
}
export async function reporteExternosMenuServerAction(meses: number[]) {
  return reporteExternosMenuAction(meses);
}

export async function centrosNovedadesMenuServerAction() {
  return centrosNovedadesMenuAction();
}
export async function subcentrosNovedadesMenuServerAction(centros: string[]) {
  return subcentrosNovedadesMenuAction(centros);
}
export async function consultarNovedadesMenuServerAction(f: IFiltroNovedadesMenu) {
  return consultarNovedadesMenuAction(f);
}
export async function grabarNovedadesMenuServerAction(f: IFiltroNovedadesMenu, fechaNovedad: string) {
  return grabarNovedadesMenuAction(f, fechaNovedad);
}
