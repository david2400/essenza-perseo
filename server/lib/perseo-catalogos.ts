import "server-only";

import { cache } from "react";
import { perseoFetch } from "@/server/lib/server-fetch";

/** Registro tal como lo devuelve perseo_java (snake_case). */
export type Dto = Record<string, unknown>;

/** Lista cruda de un recurso de perseo_java, memoizada por request (evita N+1 al resolver nombres). */
export const listaCruda = cache((ruta: string) => perseoFetch.get<Dto[]>(ruta));

export const txt = (v: unknown) => (v === null || v === undefined ? "" : String(v));

/** Valor visible (`campo`, por defecto `name`) del registro `id` de un catálogo; "" si no existe. */
export async function nombreDe(ruta: string, id: unknown, campo = "name"): Promise<string> {
  if (id === null || id === undefined || id === "") return "";
  return txt((await listaCruda(ruta)).find((x) => x.id === id)?.[campo]);
}

/** Id del registro cuyo `campo` es igual a `valor`; null si no existe. */
export async function idDe(ruta: string, valor: unknown, campo = "name"): Promise<number | null> {
  if (!valor) return null;
  const x = (await listaCruda(ruta)).find((y) => txt(y[campo]) === txt(valor));
  return (x?.id as number) ?? null;
}
