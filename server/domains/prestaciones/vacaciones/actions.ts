"use server";

import { handleError } from "@/server/lib/handlers";
import type { ActionResult } from "@/server/lib/types/action.type";
import { vacacionRepository } from "./repository";
import { vacacionGestionRepository as g } from "./gestion";
import { informeVacacionesFuncionario, type IInformeVacacionesFuncionario } from "./informe";
import type {
  ICandidatoReintegro,
  IFechaFinVacaciones,
  IFilaReporteAsentadas,
  IFilaReporteVacaciones,
  IFiltroPendientesVacaciones,
  IPendienteVacaciones,
  IPeriodoVacaciones,
  IProgramacionJefe,
  IReintegro,
  IVacacionAProgramar,
  IVacacionProgramada,
  IVacacionSinDisfrutar,
} from "./types";

async function ejecutar<T>(fn: () => Promise<T>): Promise<ActionResult<T>> {
  try {
    return { success: true, data: await fn() };
  } catch (error) {
    return handleError(error);
  }
}

export async function cambiarEstadoVacacionesAction(ids: number[], estado: "Asentada" | "Reintegrada"): Promise<ActionResult<IVacacionProgramada[]>> {
  try {
    return { success: true, data: await vacacionRepository.cambiarEstado(ids, estado) };
  } catch (error) {
    return handleError(error);
  }
}

export async function historialVacacionesAction(empleadoId: number): Promise<ActionResult<IPeriodoVacaciones[]>> {
  try {
    return { success: true, data: await vacacionRepository.historial(empleadoId) };
  } catch (error) {
    return handleError(error);
  }
}

export async function pendientesVacacionesAction(f: IFiltroPendientesVacaciones): Promise<ActionResult<IPendienteVacaciones[]>> {
  return ejecutar(() => g.pendientes(f));
}
export async function fechaFinVacacionesAction(empleadoId: number, inicio: string, dias: number): Promise<ActionResult<IFechaFinVacaciones>> {
  return ejecutar(() => g.fechaFin(empleadoId, inicio, dias));
}
export async function programadasVacacionesAction(): Promise<ActionResult<IVacacionSinDisfrutar[]>> {
  return ejecutar(() => g.programadas());
}
export async function reintegrosVacacionesAction(): Promise<ActionResult<ICandidatoReintegro[]>> {
  return ejecutar(() => g.reintegros());
}
export async function grabarReintegrosAction(items: IReintegro[]): Promise<ActionResult<string>> {
  return ejecutar(() => g.grabarReintegros(items));
}
export async function grabarVacacionesAction(items: IVacacionAProgramar[]): Promise<ActionResult<string>> {
  return ejecutar(() => g.grabar(items));
}
export async function anularVacacionesAction(novedadId: number): Promise<ActionResult<string>> {
  return ejecutar(() => g.anular(novedadId));
}
export async function reporteVacacionesAction(empleadoId: number | null, tipoFecha: 1 | 2, desde: string, hasta: string): Promise<ActionResult<IFilaReporteVacaciones[]>> {
  return ejecutar(() => g.reporte(empleadoId, tipoFecha, desde, hasta));
}
export async function reporteAsentadasVacacionesAction(desde: string, hasta: string, estados: string[], empleadoId: number | null): Promise<ActionResult<IFilaReporteAsentadas[]>> {
  return ejecutar(() => g.reporteAsentadas(desde, hasta, estados, empleadoId));
}
export async function programacionJefeAction(estado: string): Promise<ActionResult<IProgramacionJefe>> {
  return ejecutar(() => g.programacionJefe(estado));
}
export async function grabarProgramacionJefeAction(items: { empleadoId: number; fechaInicio: string }[]): Promise<ActionResult<{ grabadas: number; errores: string[] }>> {
  return ejecutar(() => g.grabarProgramacionJefe(items));
}
export async function inactivarProgramacionJefeAction(empleadoId: number, programacionId: number): Promise<ActionResult<true>> {
  return ejecutar(async () => (await g.inactivarProgramacionJefe(empleadoId, programacionId), true as const));
}
export async function impresionVacacionesAction(novedadVacacionId: number, plantilla: 1 | 3): Promise<ActionResult<Record<string, string>>> {
  return ejecutar(() => g.impresion(novedadVacacionId, plantilla));
}
export async function informeVacacionesFuncionarioAction(empleadoId: number): Promise<ActionResult<IInformeVacacionesFuncionario>> {
  return ejecutar(() => informeVacacionesFuncionario(empleadoId));
}
