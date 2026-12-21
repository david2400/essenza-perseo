"use server";

import {
  buscarInscritosDotacionAction,
  pendientesDotacionAction,
  entregarDotacionAction,
  itemsEntregaDotacionAction,
  asientosDotacionAction,
  contabilizarDotacionAction,
  enviarDotacionSiesaAction,
} from "@/server/domains/dotacion/entrega";
import type { ILineaEntregaDotacion } from "@/server/domains/dotacion/entrega";

export async function buscarInscritosDotacionServerAction(documento: string) {
  return buscarInscritosDotacionAction(documento);
}
export async function pendientesDotacionServerAction(paqueteId: number, empleadoId: number) {
  return pendientesDotacionAction(paqueteId, empleadoId);
}
export async function entregarDotacionServerAction(paqueteId: number, empleadoId: number, lineas: ILineaEntregaDotacion[]) {
  return entregarDotacionAction(paqueteId, empleadoId, lineas);
}
export async function itemsEntregaDotacionServerAction(entregaId: number) {
  return itemsEntregaDotacionAction(entregaId);
}
export async function asientosDotacionServerAction(mes: number | null) {
  return asientosDotacionAction(mes);
}
export async function contabilizarDotacionServerAction() {
  return contabilizarDotacionAction();
}
export async function enviarDotacionSiesaServerAction() {
  return enviarDotacionSiesaAction();
}
