"use server";

import { resumenPilaAction, procesarPilaAction } from "@/server/domains/seguridad-social/pila";
import type { IResumenPila } from "@/server/domains/seguridad-social/pila";

export async function resumenPilaServerAction(anio: number, mes: number, planilla: "E" | "K") {
  return resumenPilaAction(anio, mes, planilla);
}

export async function procesarPilaServerAction(anio: number, mes: number, planilla: "E" | "K") {
  return procesarPilaAction(anio, mes, planilla);
}
