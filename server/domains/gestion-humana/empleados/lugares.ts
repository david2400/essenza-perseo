import "server-only";

import { listaCruda, txt, type Dto } from "@/server/lib/perseo-catalogos";
import { ServerApiError } from "@/server/lib/types";

/**
 * Lugares de los datos personales (nacimiento, expedición y residencia).
 *
 * access_control guarda los ids de `parametros`; la pantalla elige con códigos DANE, como el resto de Perseo
 * (viáticos, aspirantes, ciudad donde labora). `/catalogs/states` trae los dos: `id` (DANE) y `parametros_id`.
 */
export interface ILugar {
  departamento: string;
  ciudad: string;
  nombre: string;
}

/** Lista del catálogo; vacía si no está disponible (perseo o parametros sin responder). */
async function catalogo(ruta: string): Promise<Dto[]> {
  try {
    return await listaCruda(ruta);
  } catch (error) {
    if (error instanceof ServerApiError && [404, 405, 503].includes(error.status)) return [];
    throw error;
  }
}

const vacio = (v: unknown) => v === null || v === undefined || v === "";

/** Ids de parametros -> códigos DANE y nombre; null si hay algo guardado que el catálogo no reconoce. */
export async function lugarDe(departamentoId: unknown, ciudadId: unknown): Promise<ILugar | null> {
  if (vacio(departamentoId) && vacio(ciudadId)) return { departamento: "", ciudad: "", nombre: "" };
  const departamento = (await catalogo("/catalogs/states")).find((x) => txt(x.parametros_id) === txt(departamentoId));
  if (!departamento) return null;
  if (vacio(ciudadId)) return { departamento: txt(departamento.id), ciudad: "", nombre: "" };
  const ciudad = (await catalogo(`/catalogs/states/${txt(departamento.id)}/cities`)).find((x) => txt(x.parametros_id) === txt(ciudadId));
  return ciudad ? { departamento: txt(departamento.id), ciudad: txt(ciudad.id), nombre: txt(ciudad.name) } : null;
}

/**
 * Códigos DANE elegidos -> [departamento, ciudad] con ids de parametros. Vacío borra el dato, salvo que lo guardado
 * no se haya podido mostrar en el formulario: ahí se conserva.
 */
export async function idsDeLugar(
  etiqueta: string,
  departamento: string,
  ciudad: string,
  guardado: [unknown, unknown],
): Promise<[number | null, number | null]> {
  if (!departamento && !ciudad) {
    if (await lugarDe(...guardado)) return [null, null];
    return guardado.map((v) => (vacio(v) ? null : Number(v))) as [number | null, number | null];
  }
  const d = (await catalogo("/catalogs/states")).find((x) => txt(x.id) === departamento);
  const c = d && (await catalogo(`/catalogs/states/${departamento}/cities`)).find((x) => txt(x.id) === ciudad);
  if (vacio(d?.parametros_id) || vacio(c?.parametros_id))
    throw new ServerApiError({ status: 422, message: `No se encontró la ${etiqueta} en el catálogo de municipios. Elíjala de nuevo o intente más tarde.` });
  return [Number(d!.parametros_id), Number(c!.parametros_id)];
}
