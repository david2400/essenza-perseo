import "server-only";

import { cache } from "react";
import { parametrosFetch } from "@/server/lib/server-fetch";
import { txt, type Dto } from "@/server/lib/perseo-catalogos";
import { RUTA_PROFESIONES } from "@/server/lib/parametros-catalogos";
import { modoDemo } from "@/server/lib/fuente-datos";
import { normalizar } from "@/components/perseo/formato";
import type { IProfesion } from "./types";

const DEMO: Dto[] = [
  { code: "22210", description: "Profesionales de enfermería", active: true },
  { code: "24110", description: "Contadores", active: true },
  { code: "26340", description: "Psicólogos", active: true },
];
const MAXIMO = 20;

/** Tabla base CUOC de parametros (lectura pública), con inactivas: un empleado puede conservar una que se desactivó. */
const catalogo = cache(async (): Promise<Dto[]> =>
  modoDemo() ? DEMO : parametrosFetch.get<Dto[]>(RUTA_PROFESIONES, { revalidate: 300 }),
);

/** Nombre de cada código guardado. Si el catálogo no responde, la ficha abre y muestra solo el código. */
export async function conNombre(codigos: string[]): Promise<IProfesion[]> {
  if (!codigos.length) return [];
  let nombres = new Map<string, string>();
  try {
    nombres = new Map((await catalogo()).map((p) => [txt(p.code), txt(p.description)]));
  } catch (error) {
    console.warn("[empleados] No se pudo consultar el catálogo de profesiones", error);
  }
  return codigos.map((codigo) => ({ codigo, nombre: nombres.get(codigo) ?? "" }));
}

/** Profesiones activas cuyo código empieza por el texto o cuyo nombre contiene todas sus palabras. */
export async function buscarProfesiones(texto: string): Promise<IProfesion[]> {
  const palabras = normalizar(texto.trim()).split(/\s+/).filter(Boolean);
  if (!palabras.length) return [];
  const encontradas: IProfesion[] = [];
  for (const p of await catalogo()) {
    if (p.active === false) continue;
    const [codigo, nombre] = [txt(p.code), txt(p.description)];
    const n = normalizar(nombre);
    if (codigo.startsWith(texto.trim()) || palabras.every((x) => n.includes(x))) encontradas.push({ codigo, nombre });
    if (encontradas.length === MAXIMO) break;
  }
  return encontradas;
}
