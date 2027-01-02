"use server";

import { ajustesConceptoAction, asignarPapelConceptoAction, guardarAjustesConceptoAction } from "@/server/domains/configuracion/conceptos";

export async function ajustesConceptoServerAction(id: number) {
  return ajustesConceptoAction(id);
}

export async function guardarAjustesConceptoServerAction(id: number, nombre: string | undefined, reglas: Record<string, string | null>) {
  return guardarAjustesConceptoAction(id, nombre, reglas);
}

export async function asignarPapelConceptoServerAction(clave: string, conceptos: number[]) {
  return asignarPapelConceptoAction(clave, conceptos);
}
