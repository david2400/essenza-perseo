"use server";

import {
  festivosNacionalesAction,
  guardarFestivosAction,
  guardarSolidaridadAction,
  guardarValoresLeyAction,
  valoresLeyAction,
  type IFestivo,
  type ITramoSolidaridad,
} from "@/server/domains/configuracion/valores-ley";

export async function valoresLeyServerAction(mes: string) {
  return valoresLeyAction(mes);
}

export async function guardarValoresLeyServerAction(mes: string, valores: Record<string, string>) {
  return guardarValoresLeyAction(mes, valores);
}

export async function guardarSolidaridadServerAction(mes: string, tramos: ITramoSolidaridad[]) {
  return guardarSolidaridadAction(mes, tramos);
}

export async function festivosNacionalesServerAction(anio: number) {
  return festivosNacionalesAction(anio);
}

export async function guardarFestivosServerAction(anio: number, festivos: IFestivo[]) {
  return guardarFestivosAction(anio, festivos);
}
