import "server-only";

import { perseoFetch } from "@/server/lib/server-fetch";
import { txt, type Dto } from "@/server/lib/perseo-catalogos";
import type { IFestivo, ITablaSolidaridad, ITramoSolidaridad, IValoresLey, IValorLey } from "./types";
import { aFraccion, aPorcentaje } from "./unidades";

const RUTA = "/payroll/legal-values";
const FESTIVOS = "/payroll/holidays";
const UNIDADES: Record<string, IValorLey["unidad"]> = { MONEY: "$", PERCENT: "%", FRACTION: "%", DAYS: "días", HOUR: "hora", ROUNDING: "redondeo" };
const oNulo = (v: unknown) => (v === null || v === undefined ? null : String(v));

function aTabla(d: unknown): ITablaSolidaridad | null {
  if (!d) return null;
  const t = d as Dto;
  return {
    vigencia: txt(t.valid_from),
    tramos: (t.brackets as Dto[]).map((b) => ({ desde: txt(b.from_minimum_wages), hasta: txt(b.to_minimum_wages), porcentaje: txt(b.rate_percent) })),
  };
}

function aValores(d: Dto): IValoresLey {
  return {
    mes: txt(d.date).slice(0, 7),
    primerMesAbierto: oNulo(d.first_open_month)?.slice(0, 7) ?? null,
    valores: (d.values as Dto[]).map((v) => {
      const ver = (x: unknown) => (x === null || x === undefined ? null : v.unit === "FRACTION" ? aPorcentaje(String(x)) : String(x));
      const siguiente = v.next as Dto | null | undefined;
      return {
        clave: txt(v.key),
        grupo: txt(v.group),
        nombre: txt(v.label),
        unidad: UNIDADES[txt(v.unit)] ?? "$",
        minimo: ver(v.min) ?? "",
        maximo: ver(v.max) ?? "",
        opciones: (v.options as string[]) ?? [],
        requerido: v.required === true,
        valor: ver(v.value),
        desde: oNulo(v.valid_from),
        anterior: ver(v.previous_year_value),
        siguiente: siguiente ? { valor: ver(siguiente.value) ?? "", desde: txt(siguiente.valid_from) } : null,
      };
    }),
    solidaridad: aTabla(d.solidarity),
    siguienteSolidaridad: aTabla(d.next_solidarity),
  };
}

const aFestivos = (d: Dto[]): IFestivo[] => d.map((f) => ({ fecha: txt(f.date), nombre: txt(f.description) }));

/** Valores de ley, solidaridad y festivos de la empresa del usuario contra `/api/payroll`. */
export const valorLeyPerseo = {
  async consultar(mes: string): Promise<IValoresLey> {
    return aValores(await perseoFetch.get<Dto>(`${RUTA}?date=${mes}-01`));
  },
  async guardar(mes: string, valores: Record<string, string>): Promise<IValoresLey> {
    const actual = await perseoFetch.get<Dto>(`${RUTA}?date=${mes}-01`);
    const fracciones = new Set((actual.values as Dto[]).filter((v) => v.unit === "FRACTION").map((v) => txt(v.key)));
    const values = Object.fromEntries(Object.entries(valores).map(([k, v]) => [k, fracciones.has(k) ? aFraccion(v) : v]));
    return aValores(await perseoFetch.put<Dto>(RUTA, { valid_from: `${mes}-01`, values }));
  },
  async guardarSolidaridad(mes: string, tramos: ITramoSolidaridad[]): Promise<IValoresLey> {
    const brackets = tramos.map((t) => ({ from_minimum_wages: t.desde || null, to_minimum_wages: t.hasta || null, rate_percent: t.porcentaje || null }));
    return aValores(await perseoFetch.put<Dto>(`${RUTA}/solidarity`, { valid_from: `${mes}-01`, brackets }));
  },
  async festivos(anio: number): Promise<IFestivo[]> {
    return aFestivos((await perseoFetch.get<Dto>(`${FESTIVOS}/${anio}`)).holidays as Dto[]);
  },
  async festivosNacionales(anio: number): Promise<IFestivo[]> {
    return aFestivos(await perseoFetch.get<Dto[]>(`${FESTIVOS}/${anio}/suggestion`));
  },
  async guardarFestivos(anio: number, festivos: IFestivo[]): Promise<IFestivo[]> {
    const d = await perseoFetch.put<Dto>(`${FESTIVOS}/${anio}`, festivos.map((f) => ({ date: f.fecha || null, description: f.nombre || null })));
    return aFestivos(d.holidays as Dto[]);
  },
};
