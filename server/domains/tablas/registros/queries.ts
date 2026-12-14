import "server-only";
import { cache } from "react";
import { registroRepository } from "./repository";
import type { Registro, TipoRegistro } from "./types";

export const getRegistros = cache((tipo: TipoRegistro) => registroRepository.list(tipo));

/** Varios catálogos en paralelo: `{ eps: [...], afp: [...] }`. */
export async function getRegistrosVarios<T extends TipoRegistro>(tipos: readonly T[]): Promise<Record<T, Registro[]>> {
  const listas = await Promise.all(tipos.map((t) => getRegistros(t)));
  return Object.fromEntries(tipos.map((t, i) => [t, listas[i]])) as Record<T, Registro[]>;
}
