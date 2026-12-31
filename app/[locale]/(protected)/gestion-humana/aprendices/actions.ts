"use server";

import { guardarPeriodoAprendizAction, inactivarPeriodoAprendizAction, type IDatosPeriodoAprendiz } from "@/server/domains/gestion-humana/aprendices";

export async function guardarPeriodoAprendizServerAction(id: number | null, d: IDatosPeriodoAprendiz) {
  return guardarPeriodoAprendizAction(id, d);
}
export async function inactivarPeriodoAprendizServerAction(id: number) {
  return inactivarPeriodoAprendizAction(id);
}
