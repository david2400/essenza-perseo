import "server-only";

import { perseoFetch } from "@/server/lib/server-fetch";
import { txt, type Dto } from "@/server/lib/perseo-catalogos";
import type { IAjustesConcepto, ICampoConcepto, IPapelesConceptos } from "./types";

const RUTA = "/payroll/concepts";

function aPapeles(d: Dto): IPapelesConceptos {
  return {
    campos: (d.fields as Dto[]).map((f) => ({
      clave: txt(f.key),
      grupo: txt(f.group),
      nombre: txt(f.label),
      descripcion: txt(f.description),
      tipo: txt(f.type) as ICampoConcepto["tipo"],
      maximo: (f.max_length as number | null) ?? null,
      opciones: ((f.options as Dto[]) ?? []).map((o) => ({ valor: txt(o.value), texto: txt(o.label) })),
    })),
    papeles: (d.roles as Dto[]).map((r) => ({
      clave: txt(r.key),
      nombre: txt(r.label),
      multiple: r.multiple === true,
      obligatorio: r.required === true,
      conceptos: r.concept_ids as number[],
    })),
    faltan: d.missing_roles as string[],
  };
}

const aAjustes = (d: Dto): IAjustesConcepto => ({
  id: d.id as number,
  codigo: txt(d.code),
  nombre: txt(d.name),
  nombreComun: (d.common_name as string | null) ?? null,
  configurado: d.configured === true,
  reglas: d.rules as Record<string, string | null>,
  papeles: d.roles as string[],
});

/** Nombre, reglas y papeles de los conceptos en la empresa del usuario contra `/api/payroll/concepts`. */
export const ajustesConceptoPerseo = {
  async papeles() {
    return aPapeles(await perseoFetch.get<Dto>(`${RUTA}/settings`));
  },
  async asignarPapel(clave: string, conceptos: number[]) {
    return aPapeles(await perseoFetch.put<Dto>(`${RUTA}/roles/${encodeURIComponent(clave)}`, { concept_ids: conceptos }));
  },
  async ajustes(id: number) {
    return aAjustes(await perseoFetch.get<Dto>(`${RUTA}/${id}/settings`));
  },
  async renombrar(id: number, nombre: string) {
    return aAjustes(await perseoFetch.put<Dto>(`${RUTA}/${id}/name`, { name: nombre }));
  },
  async guardarReglas(id: number, reglas: Record<string, string | null>) {
    return aAjustes(await perseoFetch.put<Dto>(`${RUTA}/${id}/rules`, { values: reglas }));
  },
};
