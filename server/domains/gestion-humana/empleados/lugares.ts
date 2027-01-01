import "server-only";

import { cache } from "react";
import { listaCruda, txt, type Dto } from "@/server/lib/perseo-catalogos";
import { perseoFetch } from "@/server/lib/server-fetch";
import { ServerApiError } from "@/server/lib/types";
import type { ICiudadPais, IPais } from "./types";

/**
 * Lugares de los datos personales (nacimiento, expedición y residencia).
 *
 * access_control guarda los ids de `parametros`; la pantalla elige con códigos DANE, como el resto de Perseo
 * (viáticos, aspirantes, ciudad donde labora). `/catalogs/states` trae los dos: `id` (DANE) y `parametros_id`.
 *
 * Nacimiento y expedición admiten además ciudades de otros países, como comboCiudadExpYNacimiento del PHP. Esas no
 * tienen código DANE: `pais` y `ciudad` llevan los ids de parametros y `departamento` queda vacío.
 */
export interface ILugar {
  /** Vacío = Colombia. */
  pais: string;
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

/** Países de parametros, Colombia primero. Vacío si el catálogo no responde: el formulario queda solo con Colombia. */
export const paises = async (): Promise<IPais[]> =>
  (await catalogo("/catalogs/countries")).map((x) => ({ id: txt(x.parametros_id), iso: txt(x.iso_code), nombre: txt(x.name), nacional: x.national === true }));

/** Ciudades de un país como en el PHP: "ciudad - distrito". */
export const ciudadesDePais = async (pais: string): Promise<ICiudadPais[]> =>
  (await listaCruda(`/catalogs/countries/${encodeURIComponent(pais)}/cities`)).map((x) => ({
    id: txt(x.parametros_id),
    nombre: [txt(x.name), txt(x.state_name)].filter(Boolean).join(" - "),
  }));

/** Ciudad por su id de parametros; null si no existe o el catálogo no responde. */
const ciudadMundo = cache(async (id: string): Promise<Dto | null> => {
  try {
    return await perseoFetch.get<Dto>(`/catalogs/cities/${encodeURIComponent(id)}`);
  } catch (error) {
    if (error instanceof ServerApiError && [404, 405, 503].includes(error.status)) return null;
    throw error;
  }
});

/** Lugar guardado fuera de Colombia; null si es de Colombia (municipio inactivo) o no se reconoce. */
async function lugarExtranjero(ciudadId: unknown): Promise<ILugar | null> {
  const [ciudad, lista] = await Promise.all([ciudadMundo(txt(ciudadId)), paises()]);
  const nacional = lista.find((p) => p.nacional);
  if (!ciudad || !nacional || txt(ciudad.country_parametros_id) === nacional.id) return null;
  return {
    pais: txt(ciudad.country_parametros_id),
    departamento: "",
    ciudad: txt(ciudad.parametros_id),
    nombre: `${txt(ciudad.name)} (${txt(ciudad.country_name)})`,
  };
}

/** Ids de parametros -> códigos DANE y nombre; null si hay algo guardado que el catálogo no reconoce. */
export async function lugarDe(departamentoId: unknown, ciudadId: unknown): Promise<ILugar | null> {
  if (vacio(departamentoId) && vacio(ciudadId)) return { pais: "", departamento: "", ciudad: "", nombre: "" };
  const departamento = (await catalogo("/catalogs/states")).find((x) => txt(x.parametros_id) === txt(departamentoId));
  if (!departamento) return vacio(ciudadId) ? null : lugarExtranjero(ciudadId);
  if (vacio(ciudadId)) return { pais: "", departamento: txt(departamento.id), ciudad: "", nombre: "" };
  const ciudad = (await catalogo(`/catalogs/states/${txt(departamento.id)}/cities`)).find((x) => txt(x.parametros_id) === txt(ciudadId));
  return ciudad ? { pais: "", departamento: txt(departamento.id), ciudad: txt(ciudad.id), nombre: txt(ciudad.name) } : null;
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

/**
 * Lugar de nacimiento o de expedición -> [país, departamento, ciudad] con ids de parametros. Fuera de Colombia el
 * departamento lo da la propia ciudad.
 */
export async function idsDeLugarMundo(
  etiqueta: string,
  elegido: { pais: string; departamento: string; ciudad: string },
  guardado: [pais: unknown, departamento: unknown, ciudad: unknown],
): Promise<[number | null, number | null, number | null]> {
  if (elegido.pais) {
    const c = elegido.ciudad ? await ciudadMundo(elegido.ciudad) : null;
    if (!c || txt(c.country_parametros_id) !== elegido.pais || vacio(c.state_parametros_id))
      throw new ServerApiError({ status: 422, message: `No se encontró la ${etiqueta} en el catálogo de ciudades. Elíjala de nuevo o intente más tarde.` });
    return [Number(c.country_parametros_id), Number(c.state_parametros_id), Number(c.parametros_id)];
  }
  const [departamento, ciudad] = await idsDeLugar(etiqueta, elegido.departamento, elegido.ciudad, [guardado[1], guardado[2]]);
  if (departamento === null && ciudad === null) return [null, null, null];
  // Si el formulario venía vacío es un lugar guardado que no se pudo mostrar: se conserva con su país.
  if (!elegido.ciudad) return [vacio(guardado[0]) ? null : Number(guardado[0]), departamento, ciudad];
  const nacional = (await paises()).find((p) => p.nacional);
  return [nacional ? Number(nacional.id) : null, departamento, ciudad];
}
