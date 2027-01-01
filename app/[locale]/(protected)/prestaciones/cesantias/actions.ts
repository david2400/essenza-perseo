"use server";

import { generarCesantiasAction, guardarUnidadesCesantiasAction, unidadesCesantiasAction } from "@/server/domains/prestaciones/cesantias";

export async function unidadesCesantiasServerAction() {
  return unidadesCesantiasAction();
}

export async function guardarUnidadesCesantiasServerAction(ids: number[]) {
  return guardarUnidadesCesantiasAction(ids);
}

export async function generarCesantiasServerAction(anio: number) {
  return generarCesantiasAction(anio);
}
