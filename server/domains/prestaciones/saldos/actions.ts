"use server";

import { handleError } from "@/server/lib/handlers";
import type { ActionResult } from "@/server/lib/types/action.type";
import { saldosRepository as r } from "./repository";
import type { IIndemnizacion, IMovimientoSaldo, IPrimaLiquidada, ISaldoCesantias, ISaldosContrato, ISaldosPrestaciones, ISaldoVacaciones } from "./types";

async function ejecutar<T>(fn: () => Promise<T>): Promise<ActionResult<T>> {
  try {
    return { success: true, data: await fn() };
  } catch (error) {
    return handleError(error);
  }
}

export async function saldosPrestacionesAction(empleadoId: number): Promise<ActionResult<ISaldosPrestaciones>> {
  return ejecutar(() => r.prestaciones(empleadoId));
}
export async function saldosContratoAction(empleadoId: number): Promise<ActionResult<ISaldosContrato | null>> {
  return ejecutar(() => r.saldos(empleadoId));
}
export async function liquidarPrimaAction(contratoId: number, anio: number, semestre: number): Promise<ActionResult<IPrimaLiquidada>> {
  return ejecutar(() => r.liquidarPrima(contratoId, anio, semestre));
}
export async function liquidarPrimaRetiroAction(contratoId: number): Promise<ActionResult<IPrimaLiquidada>> {
  return ejecutar(() => r.liquidarPrimaRetiro(contratoId));
}
export async function movimientosCesantiasAction(saldoId: number): Promise<ActionResult<IMovimientoSaldo[]>> {
  return ejecutar(() => r.movimientosCesantias(saldoId));
}
export async function consolidarCesantiasAction(contratoId: number, anio: number, fecha: string): Promise<ActionResult<ISaldoCesantias>> {
  return ejecutar(() => r.consolidarCesantias(contratoId, anio, fecha));
}
export async function liquidarCesantiasRetiroAction(contratoId: number, anio: number, fecha: string): Promise<ActionResult<ISaldoCesantias>> {
  return ejecutar(() => r.liquidarCesantiasRetiro(contratoId, anio, fecha));
}
export async function movimientosVacacionesAction(saldoId: number): Promise<ActionResult<IMovimientoSaldo[]>> {
  return ejecutar(() => r.movimientosVacaciones(saldoId));
}
export async function disfruteVacacionesAction(contratoId: number, desde: string, hasta: string, dias: number): Promise<ActionResult<ISaldoVacaciones>> {
  return ejecutar(() => r.disfrute(contratoId, desde, hasta, dias));
}
export async function compensacionVacacionesAction(contratoId: number, dias: number): Promise<ActionResult<ISaldoVacaciones>> {
  return ejecutar(() => r.compensacion(contratoId, dias));
}
export async function liquidarIndemnizacionAction(contratoId: number): Promise<ActionResult<IIndemnizacion>> {
  return ejecutar(() => r.liquidarIndemnizacion(contratoId));
}
