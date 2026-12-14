"use server";

import { generarEntregasAction, entregarDotacionAction, contabilizacionDotacionAction, contabilizarDotacionAction, pasarDotacionASiesaAction } from "@/server/domains/dotacion/entrega";
import type { IContabilizacionDotacion, IEntregaDotacion } from "@/server/domains/dotacion/entrega";

export async function generarEntregasServerAction(dotacion: string, cantidad: number) {
  return generarEntregasAction(dotacion, cantidad);
}

export async function entregarDotacionServerAction(id: number, cantidad: number, fecha: string) {
  return entregarDotacionAction(id, cantidad, fecha);
}

export async function contabilizacionDotacionServerAction(anio: number, mes: number) {
  return contabilizacionDotacionAction(anio, mes);
}

export async function contabilizarDotacionServerAction(anio: number, mes: number) {
  return contabilizarDotacionAction(anio, mes);
}

export async function pasarDotacionASiesaServerAction(anio: number, mes: number) {
  return pasarDotacionASiesaAction(anio, mes);
}
