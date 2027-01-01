"use server";

import { saldosPrestacionesAction, saldosContratoAction, liquidarPrimaAction, liquidarPrimaRetiroAction, movimientosCesantiasAction, consolidarCesantiasAction, liquidarCesantiasRetiroAction, movimientosVacacionesAction, disfruteVacacionesAction, compensacionVacacionesAction, liquidarIndemnizacionAction } from "@/server/domains/prestaciones/saldos";

export async function saldosPrestacionesServerAction(empleadoId: number) {
  return saldosPrestacionesAction(empleadoId);
}
export async function saldosContratoServerAction(empleadoId: number) {
  return saldosContratoAction(empleadoId);
}
export async function liquidarPrimaServerAction(contratoId: number, anio: number, semestre: number) {
  return liquidarPrimaAction(contratoId, anio, semestre);
}
export async function liquidarPrimaRetiroServerAction(contratoId: number) {
  return liquidarPrimaRetiroAction(contratoId);
}
export async function movimientosCesantiasServerAction(saldoId: number) {
  return movimientosCesantiasAction(saldoId);
}
export async function consolidarCesantiasServerAction(contratoId: number, anio: number, fecha: string) {
  return consolidarCesantiasAction(contratoId, anio, fecha);
}
export async function liquidarCesantiasRetiroServerAction(contratoId: number, anio: number, fecha: string) {
  return liquidarCesantiasRetiroAction(contratoId, anio, fecha);
}
export async function movimientosVacacionesServerAction(saldoId: number) {
  return movimientosVacacionesAction(saldoId);
}
export async function disfruteVacacionesServerAction(contratoId: number, desde: string, hasta: string, dias: number) {
  return disfruteVacacionesAction(contratoId, desde, hasta, dias);
}
export async function compensacionVacacionesServerAction(contratoId: number, dias: number) {
  return compensacionVacacionesAction(contratoId, dias);
}
export async function liquidarIndemnizacionServerAction(contratoId: number) {
  return liquidarIndemnizacionAction(contratoId);
}
