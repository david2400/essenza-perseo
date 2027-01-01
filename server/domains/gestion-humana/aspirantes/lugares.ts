import "server-only";

import { txt } from "@/server/lib/perseo-catalogos";
import { ServerApiError } from "@/server/lib/types";
import { idsDeLugarMundo, paises } from "../empleados/lugares";
import type { ILugarAspirante } from "./types";

/**
 * Lugar de nacimiento y de expedición del aspirante, en las dos columnas de texto que ya usa perseo (5 caracteres):
 * - Colombia: departamento y municipio DANE ("63" y "001").
 * - Otro país: ISO del país en el departamento ("VE") e id de parametros en la ciudad. El PHP guardaba ahí las primeras
 *   letras del distrito y CiudadID; esos valores migrados no se reconocen y se conservan sin cambios.
 */
const LARGO = 5;
const DIGITOS = /^\d+$/;

/** Códigos guardados -> lugar; null si hay algo guardado que no se reconoce. */
export async function leerLugar(departamento: unknown, ciudad: unknown): Promise<ILugarAspirante | null> {
  const d = txt(departamento).trim();
  const c = txt(ciudad).trim();
  if (!d && !c) return { pais: "", departamento: null, ciudad: null };
  if (!DIGITOS.test(c)) return null;
  if (DIGITOS.test(d)) return { pais: "", departamento: Number(d), ciudad: Number(c) };
  const pais = (await paises()).find((p) => !p.nacional && p.iso === d);
  return pais ? { pais: pais.id, departamento: null, ciudad: Number(c) } : null;
}

/** Lugar elegido -> [departamento, ciudad] para guardar. */
export async function escribirLugar(etiqueta: string, lugar: ILugarAspirante | null, previo: [unknown, unknown]): Promise<[unknown, unknown]> {
  // null: el formulario no pudo mostrar lo guardado y no se eligió otro.
  if (!lugar) return previo;
  const actual = await leerLugar(...previo);
  const { pais, departamento, ciudad } = lugar;
  if (!pais && departamento === null && ciudad === null) return actual ? [null, null] : previo;
  // Sin cambios se deja escrito como estaba.
  if (actual && actual.pais === pais && actual.departamento === departamento && actual.ciudad === ciudad) return previo;
  if (ciudad === null || (!pais && departamento === null)) throw new ServerApiError({ status: 422, message: `Elija la ${etiqueta}.` });
  if (!pais) return [String(departamento).padStart(2, "0"), String(ciudad).padStart(3, "0")];
  await idsDeLugarMundo(etiqueta, { pais, departamento: "", ciudad: String(ciudad) }, [null, null, null]);
  const iso = (await paises()).find((p) => p.id === pais)?.iso;
  if (!iso || String(ciudad).length > LARGO)
    throw new ServerApiError({ status: 422, message: `No se puede guardar la ${etiqueta}: su código no cabe en la hoja de vida del aspirante.` });
  return [iso, String(ciudad)];
}
