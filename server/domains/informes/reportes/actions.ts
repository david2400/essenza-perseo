"use server";

import { handleError } from "@/server/lib/handlers";
import type { ActionResult } from "@/server/lib/types/action.type";
import { reporteRepository as r } from "./repository";
import type { IFiltroDetalleEstadistica, IFiltroListadoNovedades, IFiltroNominaContable, IFiltroNominaReporte, IFiltroNovedadesPagadas, IFiltroResumenAnual, IParametrosEstadistica, IReporteNomina, ITablaReporte } from "./types";

async function ejecutar<T>(fn: () => Promise<T>): Promise<ActionResult<T>> {
  try {
    return { success: true, data: await fn() };
  } catch (error) {
    return handleError(error);
  }
}

export async function nominaResumenAction(f: IFiltroNominaReporte): Promise<ActionResult<IReporteNomina>> {
  return ejecutar(() => r.nominaResumen(f));
}

export async function nominaDetalleAction(areaId: number, f: IFiltroNominaReporte): Promise<ActionResult<IReporteNomina>> {
  return ejecutar(() => r.nominaDetalle(areaId, f));
}

export async function resumenAnualAction(f: IFiltroResumenAnual): Promise<ActionResult<ITablaReporte>> {
  return ejecutar(() => r.resumenAnual(f));
}

export async function nominaContableAction(f: IFiltroNominaContable): Promise<ActionResult<ITablaReporte>> {
  return ejecutar(() => r.nominaContable(f));
}

export async function contratosActivosAction(): Promise<ActionResult<number>> {
  return ejecutar(() => r.contratosActivos());
}

export async function novedadesPagadasAction(anio: number, mes: number, f: IFiltroNovedadesPagadas): Promise<ActionResult<ITablaReporte[]>> {
  return ejecutar(() => r.novedadesPagadas(anio, mes, f));
}

export async function listadoNovedadesAction(anio: number, mes: number, f: IFiltroListadoNovedades): Promise<ActionResult<ITablaReporte>> {
  return ejecutar(() => r.listadoNovedades(anio, mes, f));
}

export async function quinqueniosAction(anio: number, mes: number): Promise<ActionResult<ITablaReporte[]>> {
  return ejecutar(() => r.quinquenios(anio, mes));
}

export async function parametrosEstadisticaAction(): Promise<ActionResult<IParametrosEstadistica>> {
  return ejecutar(() => r.parametrosEstadistica());
}

export async function generarEstadisticaAction(desde: string, hasta: string, p: IParametrosEstadistica): Promise<ActionResult<number>> {
  return ejecutar(() => r.generarEstadistica(desde, hasta, p));
}

export async function reporteEstadisticaAction(desde: string, hasta: string): Promise<ActionResult<ITablaReporte>> {
  return ejecutar(() => r.reporteEstadistica(desde, hasta));
}

export async function detalleEstadisticaAction(f: IFiltroDetalleEstadistica): Promise<ActionResult<ITablaReporte>> {
  return ejecutar(() => r.detalleEstadistica(f));
}

export async function estadisticaCerradaAction(desde: string, hasta: string): Promise<ActionResult<boolean>> {
  return ejecutar(() => r.estadisticaCerrada(desde, hasta));
}

export async function cerrarEstadisticaAction(desde: string, hasta: string): Promise<ActionResult<boolean>> {
  return ejecutar(() => r.cerrarEstadistica(desde, hasta));
}
