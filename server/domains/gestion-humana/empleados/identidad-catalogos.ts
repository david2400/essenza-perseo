import "server-only";

import { cache } from "react";
import { unstable_rethrow } from "next/navigation";
import { modoDemo } from "@/server/lib/fuente-datos";
import { parametrosFetch } from "@/server/lib/server-fetch";
import { txt, type Dto } from "@/server/lib/perseo-catalogos";
import { ETIQUETA_DOCUMENTOS, ETIQUETA_ESTADOS_CIVILES, ETIQUETA_ETNIAS, RUTA_DOCUMENTOS, RUTA_ESTADOS_CIVILES, RUTA_ETNIAS } from "@/server/lib/parametros-catalogos";
import { parentescos } from "./familia";
import { ETNIAS_DEMO, OPCIONES_DEMO } from "./familia-demo";
import { ESTADOS_CIVILES, TIPOS_DOCUMENTO, tipoDocumentoPerseo } from "./identidad";
import type { IListasIdentidad, IOpcion } from "./types";

async function leer(ruta: string, etiqueta: string, base: IOpcion[], codigo: (c: string) => string | undefined): Promise<IOpcion[]> {
  if (modoDemo()) return base;
  try {
    const porCodigo = new Map<string, IOpcion>();
    for (const d of await parametrosFetch.get<Dto[]>(ruta, { revalidate: 300, tags: [etiqueta] })) {
      const valor = codigo(txt(d.code));
      if (valor && !porCodigo.has(valor)) porCodigo.set(valor, { valor, texto: txt(d.name) || valor, activo: d.active !== false });
    }
    return porCodigo.size ? [...porCodigo.values()] : base;
  } catch (error) {
    unstable_rethrow(error);
    console.warn(`[empleados] No se pudo consultar ${ruta}; se usa la lista básica`, error);
    return base;
  }
}

/** El estado civil se guarda en un solo carácter: un código más largo no se podría guardar y no se ofrece. */
export const getEstadosCiviles = cache(() => leer(RUTA_ESTADOS_CIVILES, ETIQUETA_ESTADOS_CIVILES, ESTADOS_CIVILES, (c) => (c.length === 1 ? c : undefined)));
export const getTiposDocumento = cache(() => leer(RUTA_DOCUMENTOS, ETIQUETA_DOCUMENTOS, TIPOS_DOCUMENTO, tipoDocumentoPerseo));
export const getParentescos = cache(async (): Promise<IOpcion[]> => (modoDemo() ? OPCIONES_DEMO.parentescos : parentescos()));
/** Pertenencia étnica: perseo guarda el código como número. Vacío si el catálogo no tiene datos o no responde. */
export const getEtnias = cache(async (): Promise<IOpcion[]> =>
  modoDemo() ? ETNIAS_DEMO : leer(RUTA_ETNIAS, ETIQUETA_ETNIAS, [], (c) => (/^\d+$/.test(c) ? c : undefined)),
);
export const getListasIdentidad = cache(async (): Promise<IListasIdentidad> => {
  const [estadosCiviles, tiposDocumento, k, etnias] = await Promise.all([getEstadosCiviles(), getTiposDocumento(), getParentescos(), getEtnias()]);
  return { estadosCiviles, tiposDocumento, parentescos: k, etnias };
});
export const nombreEstadoCivil = async (codigo: unknown) =>
  [...(await getEstadosCiviles()), ...ESTADOS_CIVILES].find((o) => o.valor === txt(codigo).trim())?.texto ?? txt(codigo);
