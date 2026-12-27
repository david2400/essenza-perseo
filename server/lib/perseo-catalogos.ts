import "server-only";

import { cache } from "react";
import { etiquetaCatalogo, perseoFetch } from "@/server/lib/server-fetch";

/** Registro tal como lo devuelve perseo_java (snake_case). */
export type Dto = Record<string, unknown>;

/**
 * Segundos que un catálogo (/catalogs/...) se reutiliza entre peticiones. 0 desactiva la caché.
 * La clave de la caché de fetch de Next incluye los encabezados (el Bearer de access_control),
 * así que nunca se comparte entre usuarios ni entre empresas. Crear, editar o borrar en ese
 * catálogo desde esta app la invalida al instante (perseoFetch -> revalidateTag); un cambio
 * hecho por fuera (otro sistema) se ve, como máximo, tras este tiempo.
 */
const TTL_CATALOGOS = (() => {
  const v = Number(process.env.PERSEO_CATALOGOS_REVALIDATE);
  return Number.isFinite(v) && v >= 0 ? v : 300;
})();

/** Lista cruda de un recurso de perseo_java, memoizada por request (evita N+1 al resolver nombres). */
export const listaCruda = cache((ruta: string) => {
  const etiqueta = TTL_CATALOGOS > 0 ? etiquetaCatalogo(ruta) : null;
  return perseoFetch.get<Dto[]>(ruta, etiqueta ? { revalidate: TTL_CATALOGOS, tags: [etiqueta] } : undefined);
});

export const txt = (v: unknown) => (v === null || v === undefined ? "" : String(v));

/**
 * Registros de un catálogo indexados por `campo` (por defecto `id`), memoizado por request.
 * Las listas de empleados resuelven ~10 nombres por fila: con el índice cada búsqueda es O(1)
 * en lugar de recorrer el catálogo completo. Si dos registros comparten el valor gana el
 * primero, igual que con `.find()`.
 */
export const indiceDe = cache(async (ruta: string, campo: string = "id"): Promise<Map<unknown, Dto>> => {
  const indice = new Map<unknown, Dto>();
  for (const x of await listaCruda(ruta)) {
    // Sin filtrar claves vacías: `.find((x) => x.campo === v)` también coincidía con undefined/null.
    if (!indice.has(x[campo])) indice.set(x[campo], x);
  }
  return indice;
});

/** Valor visible (`campo`, por defecto `name`) del registro `id` de un catálogo; "" si no existe. */
export async function nombreDe(ruta: string, id: unknown, campo = "name"): Promise<string> {
  if (id === null || id === undefined || id === "") return "";
  return txt((await indiceDe(ruta)).get(id)?.[campo]);
}

/** Id del registro cuyo `campo` es igual a `valor`; null si no existe. */
export async function idDe(ruta: string, valor: unknown, campo = "name"): Promise<number | null> {
  if (!valor) return null;
  const x = (await listaCruda(ruta)).find((y) => txt(y[campo]) === txt(valor));
  return (x?.id as number) ?? null;
}
