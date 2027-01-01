"use server";

import { recalcularHorasAction } from "@/server/domains/programacion/horario";

// La programación se consulta por la URL (año, mes, unidad, área). La edición de turnos todavía
// no tiene endpoint en perseo_java.
export async function recalcularHorasServerAction(anio: number, mes: number) {
  return recalcularHorasAction(anio, mes);
}
