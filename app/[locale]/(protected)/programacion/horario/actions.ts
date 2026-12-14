"use server";

import { asignarTurnoAction } from "@/server/domains/programacion/horario";
import type { CodigoTurno, IProgramacionEmpleado } from "@/server/domains/programacion/horario";

export async function asignarTurnoServerAction(empleadoId: number, dia: number, codigo: CodigoTurno) {
  return asignarTurnoAction(empleadoId, dia, codigo);
}
