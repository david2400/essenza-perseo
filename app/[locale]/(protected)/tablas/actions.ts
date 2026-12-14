"use server";

import { cambiarEstadoRegistroAction, guardarRegistroAction } from "@/server/domains/tablas/registros";
import type { Registro, TipoRegistro } from "@/server/domains/tablas/registros";

/** Usadas por todas las pantallas de catálogo (Organización, Configuración, Tablas, Dotación…). */
export async function guardarRegistroServerAction(tipo: TipoRegistro, registro: Registro, nuevo: boolean, idCampo?: string) {
  return guardarRegistroAction(tipo, registro, nuevo, idCampo);
}

export async function cambiarEstadoRegistroServerAction(tipo: TipoRegistro, id: Registro[string], estado: "A" | "I", idCampo?: string) {
  return cambiarEstadoRegistroAction(tipo, id, estado, idCampo);
}
