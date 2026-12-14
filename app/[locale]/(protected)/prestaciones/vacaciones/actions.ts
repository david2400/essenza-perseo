"use server";

import { cambiarEstadoVacacionesAction, historialVacacionesAction } from "@/server/domains/prestaciones/vacaciones";
import type { IPeriodoVacaciones, IVacacionProgramada } from "@/server/domains/prestaciones/vacaciones";

export async function cambiarEstadoVacacionesServerAction(ids: number[], estado: "Asentada" | "Reintegrada") {
  return cambiarEstadoVacacionesAction(ids, estado);
}

export async function historialVacacionesServerAction(empleadoId: number) {
  return historialVacacionesAction(empleadoId);
}
