"use server";

import { handleError } from "@/server/lib/handlers";
import type { ActionResult } from "@/server/lib/types/action.type";
import { novedadesMenuRepository as nm, valeMenuRepository as r } from "./repository";
import type { IConsultaNovedadesMenu, IFiltroNovedadesMenu, IResultadoNovedadesMenu, ICategoriaMenu, IParametroContableMenu, IReporteEntregasMenu, IReporteExternosMenu, IResultadoCausacionMenu, IValeMenu } from "./types";

async function ejecutar<T>(fn: () => Promise<T>): Promise<ActionResult<T>> {
  try {
    return { success: true, data: await fn() };
  } catch (error) {
    return handleError(error);
  }
}

export type CalendarioMenu = { vales: IValeMenu[]; categoria: ICategoriaMenu | null };

const calendario = async (empleadoId: number, anio: number, mes: number): Promise<CalendarioMenu> => {
  const [vales, categoria] = await Promise.all([r.vales(empleadoId, anio, mes), r.categoria(empleadoId).catch(() => null)]);
  return { vales, categoria };
};

export async function calendarioMenuAction(empleadoId: number, anio: number, mes: number): Promise<ActionResult<CalendarioMenu>> {
  return ejecutar(() => calendario(empleadoId, anio, mes));
}
export async function autorizarMenuAction(empleadoId: number, fechas: string[], centro: string, subcentro: string, observacion: string, anio: number, mes: number): Promise<ActionResult<CalendarioMenu>> {
  return ejecutar(async () => (await r.autorizar(empleadoId, fechas, centro, subcentro, observacion), calendario(empleadoId, anio, mes)));
}
export async function anularValeMenuAction(id: number, empleadoId: number, anio: number, mes: number): Promise<ActionResult<CalendarioMenu>> {
  return ejecutar(async () => (await r.anular(id), calendario(empleadoId, anio, mes)));
}
export async function categoriaMenuAction(empleadoId: number): Promise<ActionResult<ICategoriaMenu>> {
  return ejecutar(() => r.categoria(empleadoId));
}
export async function entregarMenuAction(empleadoId: number, fecha: string | null): Promise<ActionResult<IValeMenu[]>> {
  return ejecutar(async () => (await r.entregar(empleadoId, fecha), r.entregasHoy()));
}
export async function cancelarEntregaMenuAction(id: number): Promise<ActionResult<IValeMenu[]>> {
  return ejecutar(async () => (await r.cancelarEntrega(id), r.entregasHoy()));
}
export async function guardarParametroMenuAction(p: IParametroContableMenu): Promise<ActionResult<IParametroContableMenu[]>> {
  return ejecutar(async () => (await r.guardarParametro(p), r.parametros()));
}
export async function inactivarParametroMenuAction(id: number): Promise<ActionResult<IParametroContableMenu[]>> {
  return ejecutar(async () => (await r.inactivarParametro(id), r.parametros()));
}
export async function causarMenuAction(desde: string, hasta: string): Promise<ActionResult<IResultadoCausacionMenu>> {
  return ejecutar(() => r.causar(desde, hasta));
}
export async function externosMenuAction(desde: string, hasta: string): Promise<ActionResult<IResultadoCausacionMenu>> {
  return ejecutar(() => r.externos(desde, hasta));
}
export async function reporteEntregasMenuAction(meses: number[], fecha: string | null): Promise<ActionResult<IReporteEntregasMenu[]>> {
  return ejecutar(() => r.reporteEntregas(meses, fecha));
}
export async function reporteExternosMenuAction(meses: number[]): Promise<ActionResult<IReporteExternosMenu[]>> {
  return ejecutar(() => r.reporteExternos(meses));
}

export async function centrosNovedadesMenuAction(): Promise<ActionResult<string[]>> {
  return ejecutar(() => nm.centros());
}
export async function subcentrosNovedadesMenuAction(centros: string[]): Promise<ActionResult<{ centro: string; subcentro: string }[]>> {
  return ejecutar(() => nm.subcentros(centros));
}
export async function consultarNovedadesMenuAction(f: IFiltroNovedadesMenu): Promise<ActionResult<IConsultaNovedadesMenu>> {
  return ejecutar(() => nm.consultar(f));
}
export async function grabarNovedadesMenuAction(f: IFiltroNovedadesMenu, fechaNovedad: string): Promise<ActionResult<IResultadoNovedadesMenu>> {
  return ejecutar(() => nm.grabar(f, fechaNovedad));
}
