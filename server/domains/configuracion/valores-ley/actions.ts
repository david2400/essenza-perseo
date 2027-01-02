"use server";

import { handleError } from "@/server/lib/handlers";
import type { ActionResult } from "@/server/lib/types/action.type";
import { valorLeyRepository } from "./repository";
import type { IFestivo, ITramoSolidaridad, IValoresLey } from "./types";

async function resultado<T>(accion: () => Promise<T>): Promise<ActionResult<T>> {
  try {
    return { success: true, data: await accion() };
  } catch (error) {
    return handleError(error);
  }
}

/** Valores y solidaridad del mes, con los festivos de su año. */
export async function valoresLeyAction(mes: string): Promise<ActionResult<{ valores: IValoresLey; festivos: IFestivo[] }>> {
  return resultado(async () => {
    const [valores, festivos] = await Promise.all([valorLeyRepository.consultar(mes), valorLeyRepository.festivos(Number(mes.slice(0, 4)))]);
    return { valores, festivos };
  });
}

export async function guardarValoresLeyAction(mes: string, valores: Record<string, string>): Promise<ActionResult<IValoresLey>> {
  return resultado(() => valorLeyRepository.guardar(mes, valores));
}

export async function guardarSolidaridadAction(mes: string, tramos: ITramoSolidaridad[]): Promise<ActionResult<IValoresLey>> {
  return resultado(() => valorLeyRepository.guardarSolidaridad(mes, tramos));
}

export async function festivosNacionalesAction(anio: number): Promise<ActionResult<IFestivo[]>> {
  return resultado(() => valorLeyRepository.festivosNacionales(anio));
}

export async function guardarFestivosAction(anio: number, festivos: IFestivo[]): Promise<ActionResult<IFestivo[]>> {
  return resultado(() => valorLeyRepository.guardarFestivos(anio, festivos));
}
