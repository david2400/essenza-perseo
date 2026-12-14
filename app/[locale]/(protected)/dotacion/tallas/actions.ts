"use server";

import { guardarTallasAction, validarCargueTallasAction, cargarTallasAction } from "@/server/domains/dotacion/tallas";
import type { IFilaCargueTallas, ITallasEmpleado, ITallasEmpleadoForm } from "@/server/domains/dotacion/tallas";

export async function guardarTallasServerAction(f: ITallasEmpleadoForm) {
  return guardarTallasAction(f);
}

export async function validarCargueTallasServerAction(contenido: string, separador: "," | ";") {
  return validarCargueTallasAction(contenido, separador);
}

export async function cargarTallasServerAction(filas: IFilaCargueTallas[]) {
  return cargarTallasAction(filas);
}
