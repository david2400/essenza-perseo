import "server-only";

import { accessControlFetch } from "./server-fetch";

/** Persona de access_control (Client). perseo_java solo guarda su id: external_person_ref = id_client. */
export interface ClienteAc {
  id_client: number;
  first_name?: string;
  second_name?: string;
  first_last_name?: string;
  second_last_name?: string;
  type_id?: string;
  card_id?: string;
  sex?: string;
}

const MAX_IDS_CLIENTES = 500; // máximo de GET /clients?ids=

/**
 * Personas de access_control solo de los id_client pedidos (GET /clients?ids=, en bloques de 500).
 * Un access_control sin ese filtro ignora ?ids= y responde todas las personas: el cruce por id
 * sigue siendo correcto, solo que sin el ahorro.
 */
export async function clientesPorId(ids: unknown[]): Promise<Map<string, ClienteAc>> {
  const unicos = [...new Set(ids.map((v) => (v === null || v === undefined ? "" : String(v))).filter(Boolean))];
  const mapa = new Map<string, ClienteAc>();
  for (let i = 0; i < unicos.length; i += MAX_IDS_CLIENTES) {
    const bloque = unicos.slice(i, i + MAX_IDS_CLIENTES);
    const lista = await accessControlFetch.get<ClienteAc[]>("/clients", { params: { ids: bloque.join(",") } });
    for (const c of lista) mapa.set(String(c.id_client), c);
  }
  return mapa;
}

/** "Nombres Apellidos" de una persona; "" si no hay datos. */
export function nombreCliente(c: ClienteAc | undefined): string {
  return [c?.first_name, c?.second_name, c?.first_last_name, c?.second_last_name].filter((x) => x && x.trim()).join(" ");
}
