import "server-only";

import { perseoFetch } from "@/server/lib/server-fetch";
import { txt, type Dto } from "@/server/lib/perseo-catalogos";
import type { CatalogoLista, IListasEmpresa, IOpcionLista } from "./types";

const RUTA = "/payroll/company-lists";

function aListas(d: Dto): IListasEmpresa {
  const opciones = d.options as Record<CatalogoLista, Dto[]>;
  const de = (k: CatalogoLista): IOpcionLista[] => (opciones[k] ?? []).map((o) => ({ id: Number(o.id), nombre: txt(o.name), activa: o.active === true }));
  return {
    listas: (d.lists as Dto[]).map((l) => ({
      clave: txt(l.key),
      catalogo: l.kind as CatalogoLista,
      seccion: l.section ? txt(l.section) : null,
      nombre: txt(l.label),
      descripcion: txt(l.description),
      maximo: Number(l.max),
      revisada: l.reviewed === true,
      ids: (l.ids as number[]).map(Number),
    })),
    opciones: {
      UNIT: de("UNIT"),
      JOB_POSITION: de("JOB_POSITION"),
      CONTRACT_TYPE: de("CONTRACT_TYPE"),
      WORK_SCHEDULE: de("WORK_SCHEDULE"),
      CONCEPT: de("CONCEPT"),
      CONCEPT_GROUP: de("CONCEPT_GROUP"),
      BANK: de("BANK"),
      EMPLOYEE: [],
    },
  };
}

/** Listas de la empresa del usuario contra `/api/payroll/company-lists`. */
export const listaEmpresaPerseo = {
  async consultar(): Promise<IListasEmpresa> {
    return aListas(await perseoFetch.get<Dto>(RUTA));
  },
  async guardar(clave: string, ids: number[]): Promise<IListasEmpresa> {
    return aListas(await perseoFetch.put<Dto>(`${RUTA}/${encodeURIComponent(clave)}`, { ids }));
  },
};
