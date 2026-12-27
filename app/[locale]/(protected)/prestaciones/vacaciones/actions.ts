"use server";

import {
  anularVacacionesAction,
  fechaFinVacacionesAction,
  grabarProgramacionJefeAction,
  grabarReintegrosAction,
  grabarVacacionesAction,
  historialVacacionesAction,
  informeVacacionesFuncionarioAction,
  impresionVacacionesAction,
  inactivarProgramacionJefeAction,
  pendientesVacacionesAction,
  programacionJefeAction,
  programadasVacacionesAction,
  reintegrosVacacionesAction,
  reporteAsentadasVacacionesAction,
  reporteVacacionesAction,
} from "@/server/domains/prestaciones/vacaciones";
import type { IFiltroPendientesVacaciones, IReintegro, IVacacionAProgramar } from "@/server/domains/prestaciones/vacaciones";

export async function historialVacacionesServerAction(empleadoId: number) {
  return historialVacacionesAction(empleadoId);
}
export async function pendientesVacacionesServerAction(f: IFiltroPendientesVacaciones) {
  return pendientesVacacionesAction(f);
}
export async function fechaFinVacacionesServerAction(empleadoId: number, inicio: string, dias: number) {
  return fechaFinVacacionesAction(empleadoId, inicio, dias);
}
export async function programadasVacacionesServerAction() {
  return programadasVacacionesAction();
}
export async function reintegrosVacacionesServerAction() {
  return reintegrosVacacionesAction();
}
export async function grabarReintegrosServerAction(items: IReintegro[]) {
  return grabarReintegrosAction(items);
}
export async function grabarVacacionesServerAction(items: IVacacionAProgramar[]) {
  return grabarVacacionesAction(items);
}
export async function anularVacacionesServerAction(novedadId: number) {
  return anularVacacionesAction(novedadId);
}
export async function reporteVacacionesServerAction(empleadoId: number | null, tipoFecha: 1 | 2, desde: string, hasta: string) {
  return reporteVacacionesAction(empleadoId, tipoFecha, desde, hasta);
}
export async function reporteAsentadasVacacionesServerAction(desde: string, hasta: string, estados: string[], empleadoId: number | null) {
  return reporteAsentadasVacacionesAction(desde, hasta, estados, empleadoId);
}
export async function programacionJefeServerAction(estado: string) {
  return programacionJefeAction(estado);
}
export async function grabarProgramacionJefeServerAction(items: { empleadoId: number; fechaInicio: string }[]) {
  return grabarProgramacionJefeAction(items);
}
export async function inactivarProgramacionJefeServerAction(empleadoId: number, programacionId: number) {
  return inactivarProgramacionJefeAction(empleadoId, programacionId);
}
export async function impresionVacacionesServerAction(novedadVacacionId: number, plantilla: 1 | 3) {
  return impresionVacacionesAction(novedadVacacionId, plantilla);
}
export async function informeVacacionesFuncionarioServerAction(empleadoId: number) {
  return informeVacacionesFuncionarioAction(empleadoId);
}
