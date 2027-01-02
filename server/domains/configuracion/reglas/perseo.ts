import "server-only";

import { perseoFetch } from "@/server/lib/server-fetch";
import { txt, type Dto } from "@/server/lib/perseo-catalogos";
import type { IReglaEmpresa, IReglasEmpresa } from "./types";

const RUTA = "/payroll/company-settings";
const oNulo = (v: unknown) => (v === null || v === undefined ? null : String(v));

function aReglas(d: Dto): IReglasEmpresa {
  return {
    mes: txt(d.date).slice(0, 7),
    primerMesAbierto: oNulo(d.first_open_month)?.slice(0, 7) ?? null,
    faltan: (d.missing as string[]) ?? [],
    faltanSalidas: (d.missing_outputs as string[]) ?? [],
    reglas: (d.settings as Dto[]).map((s) => {
      const siguiente = s.next as Dto | null | undefined;
      return {
        clave: txt(s.key),
        ambito: txt(s.scope) as IReglaEmpresa["ambito"],
        grupo: txt(s.group),
        nombre: txt(s.label),
        descripcion: txt(s.description),
        tipo: txt(s.type) as IReglaEmpresa["tipo"],
        minimo: oNulo(s.min),
        maximo: oNulo(s.max),
        dependeDe: oNulo(s.required_when),
        valor: oNulo(s.value),
        desde: oNulo(s.valid_from),
        siguiente: siguiente ? { valor: txt(siguiente.value), desde: txt(siguiente.valid_from) } : null,
      };
    }),
  };
}

/** Reglas de la empresa del usuario contra `/api/payroll/company-settings`. */
export const reglaEmpresaPerseo = {
  async consultar(mes: string): Promise<IReglasEmpresa> {
    return aReglas(await perseoFetch.get<Dto>(`${RUTA}?date=${mes}-01`));
  },
  async guardar(mes: string, valores: Record<string, string>): Promise<IReglasEmpresa> {
    return aReglas(await perseoFetch.put<Dto>(RUTA, { valid_from: `${mes}-01`, values: valores }));
  },
};
