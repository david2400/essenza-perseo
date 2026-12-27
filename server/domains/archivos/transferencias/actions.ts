"use server";

import { handleError } from "@/server/lib/handlers";
import type { ActionResult } from "@/server/lib/types/action.type";
import { transferenciaRepository as r } from "./repository";
import type { IArchivoPlano, IEncabezadoTransferenciaMes, IResultadoFondoCesantias, IResultadoTransferencia, ITablaReporte } from "./types";

async function ejecutar<T>(fn: () => Promise<T>): Promise<ActionResult<T>> {
  try {
    return { success: true, data: await fn() };
  } catch (error) {
    return handleError(error);
  }
}

export async function consultarTransferenciaAction(a: number, m: number, p: number, u: number): Promise<ActionResult<IResultadoTransferencia>> {
  return ejecutar(() => r.consultar(a, m, p, u));
}
export async function generarTransferenciaAction(a: number, m: number, p: number, u: number): Promise<ActionResult<IResultadoTransferencia>> {
  return ejecutar(() => r.generar(a, m, p, u));
}
export async function archivoTransferenciaAction(a: number, m: number, p: number, u: number): Promise<ActionResult<IArchivoPlano>> {
  return ejecutar(() => r.archivo(a, m, p, u));
}
export async function cerrarTransferenciaAction(a: number, m: number, p: number, u: number): Promise<ActionResult<number>> {
  return ejecutar(() => r.cerrar(a, m, p, u));
}
export async function borrarBorradoresTransferenciaAction(a: number, m: number, p: number): Promise<ActionResult<number>> {
  return ejecutar(() => r.borrarBorradores(a, m, p));
}
export async function encabezadosTransferenciaMesAction(a: number, m: number): Promise<ActionResult<IEncabezadoTransferenciaMes[]>> {
  return ejecutar(() => r.encabezadosMes(a, m));
}
export async function monitorTransferenciaAction(a: number, m: number, p: number, u: number): Promise<ActionResult<ITablaReporte[]>> {
  return ejecutar(() => r.monitor(a, m, p, u));
}
export async function consultarCesantiasFondoAction(a: number, u: number): Promise<ActionResult<IResultadoFondoCesantias>> {
  return ejecutar(() => r.consultarCesantias(a, u));
}
export async function generarCesantiasFondoAction(a: number, m: number, u: number): Promise<ActionResult<IResultadoFondoCesantias>> {
  return ejecutar(() => r.generarCesantias(a, m, u));
}
export async function archivoCesantiasFondoAction(a: number, u: number): Promise<ActionResult<IArchivoPlano>> {
  return ejecutar(() => r.archivoCesantias(a, u));
}
export async function cerrarCesantiasFondoAction(a: number): Promise<ActionResult<number>> {
  return ejecutar(() => r.cerrarCesantias(a));
}
