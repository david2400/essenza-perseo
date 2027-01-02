import "server-only";

import { perseoFetch } from "@/server/lib/server-fetch";
import { txt, type Dto } from "@/server/lib/perseo-catalogos";
import type { ICopiaInicial, IEmpresaOrigen, IEstadoInicial } from "./types";

const RUTA = "/payroll/company-setup";

const aEstado = (d: Dto): IEstadoInicial => ({
  fecha: txt(d.date),
  lista: d.ready === true,
  secciones: (d.sections as Dto[]).map((s) => ({ clave: txt(s.key), nombre: txt(s.label), obligatoria: s.required === true, faltan: (s.missing as string[]) ?? [] })),
});

/** Configuración inicial de la empresa del usuario contra `/api/payroll/company-setup`. */
export const inicialPerseo = {
  async consultar(): Promise<IEstadoInicial> {
    return aEstado(await perseoFetch.get<Dto>(RUTA));
  },
  async empresas(): Promise<IEmpresaOrigen[]> {
    return (await perseoFetch.get<Dto[]>(`${RUTA}/companies`)).map((e) => ({ id: Number(e.id), nombre: txt(e.name) }));
  },
  async copiar(empresaId: number | null): Promise<ICopiaInicial> {
    const d = await perseoFetch.post<Dto>(`${RUTA}/copy`, { company_id: empresaId });
    return { copiado: (d.copied as Dto[]).map((c) => ({ nombre: txt(c.label), cantidad: Number(c.count) })), estado: aEstado(d.status as Dto) };
  },
};
