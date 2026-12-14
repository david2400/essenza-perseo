"use server";

import { guardarParametrosNominaAction } from "@/server/domains/configuracion/parametros";
import type { IParametroNomina, IParametrosAnio } from "@/server/domains/configuracion/parametros";

export async function guardarParametrosNominaServerAction(anio: number, parametros: IParametroNomina[]) {
  return guardarParametrosNominaAction(anio, parametros);
}
