"use server";

import {
  nominaResumenAction,
  nominaDetalleAction,
  resumenAnualAction,
  nominaContableAction,
  contratosActivosAction,
  novedadesPagadasAction,
  listadoNovedadesAction,
  quinqueniosAction,
  parametrosEstadisticaAction,
  generarEstadisticaAction,
  reporteEstadisticaAction,
  detalleEstadisticaAction,
  estadisticaCerradaAction,
  cerrarEstadisticaAction,
  type IFiltroDetalleEstadistica,
  type IFiltroListadoNovedades,
  type IFiltroNominaContable,
  type IFiltroNominaReporte,
  type IFiltroNovedadesPagadas,
  type IFiltroResumenAnual,
  type IParametrosEstadistica,
} from "@/server/domains/informes/reportes";

/** Reportes de solo lectura de perseo_java (informes de nómina, novedades y estadística 2005A). */
export async function nominaResumenServerAction(f: IFiltroNominaReporte) {
  return nominaResumenAction(f);
}
export async function nominaDetalleServerAction(areaId: number, f: IFiltroNominaReporte) {
  return nominaDetalleAction(areaId, f);
}
export async function resumenAnualServerAction(f: IFiltroResumenAnual) {
  return resumenAnualAction(f);
}
export async function nominaContableServerAction(f: IFiltroNominaContable) {
  return nominaContableAction(f);
}
export async function contratosActivosServerAction() {
  return contratosActivosAction();
}
export async function novedadesPagadasServerAction(anio: number, mes: number, f: IFiltroNovedadesPagadas) {
  return novedadesPagadasAction(anio, mes, f);
}
export async function listadoNovedadesServerAction(anio: number, mes: number, f: IFiltroListadoNovedades) {
  return listadoNovedadesAction(anio, mes, f);
}
export async function quinqueniosServerAction(anio: number, mes: number) {
  return quinqueniosAction(anio, mes);
}
export async function parametrosEstadisticaServerAction() {
  return parametrosEstadisticaAction();
}
export async function generarEstadisticaServerAction(desde: string, hasta: string, p: IParametrosEstadistica) {
  return generarEstadisticaAction(desde, hasta, p);
}
export async function reporteEstadisticaServerAction(desde: string, hasta: string) {
  return reporteEstadisticaAction(desde, hasta);
}
export async function detalleEstadisticaServerAction(f: IFiltroDetalleEstadistica) {
  return detalleEstadisticaAction(f);
}
export async function estadisticaCerradaServerAction(desde: string, hasta: string) {
  return estadisticaCerradaAction(desde, hasta);
}
export async function cerrarEstadisticaServerAction(desde: string, hasta: string) {
  return cerrarEstadisticaAction(desde, hasta);
}
