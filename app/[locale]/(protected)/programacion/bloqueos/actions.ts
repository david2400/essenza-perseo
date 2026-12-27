"use server";

import { alternarBloqueoAction, guardarBloqueoAction, type INuevoBloqueo } from "@/server/domains/programacion/bloqueos";
import {
  empleadosProgramadosAction,
  guardarNomenclaturaAction,
  nomenclaturaAction,
  programadoresTurnosAction,
  reasignarProgramadorTurnosAction,
  type IFiltroProgramados,
  type IReemplazoNomenclatura,
} from "@/server/domains/programacion/programadores";

export async function alternarBloqueoServerAction(id: number) {
  return alternarBloqueoAction(id);
}
export async function guardarBloqueoServerAction(b: INuevoBloqueo) {
  return guardarBloqueoAction(b);
}
export async function programadoresTurnosServerAction() {
  return programadoresTurnosAction();
}
export async function empleadosProgramadosServerAction(f: IFiltroProgramados) {
  return empleadosProgramadosAction(f);
}
export async function reasignarProgramadorTurnosServerAction(empleados: number[], programadorId: number | null) {
  return reasignarProgramadorTurnosAction(empleados, programadorId);
}
export async function nomenclaturaServerAction() {
  return nomenclaturaAction();
}
export async function guardarNomenclaturaServerAction(pares: IReemplazoNomenclatura[]) {
  return guardarNomenclaturaAction(pares);
}
