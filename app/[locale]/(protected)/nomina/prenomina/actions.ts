"use server";

import {
  asentarPrenominaAction,
  consultarPrenominaAction,
  desasentarPrenominaAction,
  detalleNominaAction,
  generarPrenominaAction,
} from "@/server/domains/nomina/prenomina";
import type { IFiltroPrenomina } from "@/server/domains/nomina/prenomina";

export async function consultarPrenominaServerAction(filtro: IFiltroPrenomina) {
  return consultarPrenominaAction(filtro);
}

export async function detalleNominaServerAction(filtro: IFiltroPrenomina, empleadoId: number, contratoId: number) {
  return detalleNominaAction(filtro, empleadoId, contratoId);
}

export async function generarPrenominaServerAction(filtro: IFiltroPrenomina) {
  return generarPrenominaAction(filtro);
}

export async function asentarPrenominaServerAction(filtro: IFiltroPrenomina, empleadoId: number) {
  return asentarPrenominaAction(filtro, empleadoId);
}

export async function desasentarPrenominaServerAction(filtro: IFiltroPrenomina, empleadoId: number, contratoId: number) {
  return desasentarPrenominaAction(filtro, empleadoId, contratoId);
}
