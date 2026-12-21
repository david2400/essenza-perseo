import "server-only";

import { perseoFetch } from "@/server/lib/server-fetch";
import { listaCruda, txt, type Dto } from "@/server/lib/perseo-catalogos";
import type {
  ICategoriaMenu,
  ICentroMenu,
  IParametroContableMenu,
  IReporteEntregasMenu,
  IReporteExternosMenu,
  IResultadoCausacionMenu,
  IValeMenu,
} from "./types";

/**
 * Vale menú contra `/api/payroll/meal-vouchers` (Valemenu, CausacionMenu y ReporteValeMenu del PHP).
 * Centro = código del centro de costo (3); subcentro = código legado del subcentro (6).
 */
const P = "/payroll/meal-vouchers";
const n = (v: unknown) => Number(v ?? 0);

function aVale(v: Dto): IValeMenu {
  return {
    id: v.id as number,
    empleadoId: v.employee_id as number,
    cedula: txt(v.document_number).trim(),
    centro: txt(v.center).trim(),
    subcentro: txt(v.sub_center).trim(),
    valor: n(v.employee_value),
    observacion: txt(v.observation),
    estado: (txt(v.status).trim() || "A") as IValeMenu["estado"],
    fecha: txt(v.applies_on).slice(0, 10),
    entregadoPor: txt(v.delivered_by),
    entregadoEn: txt(v.delivered_at),
    novedadId: (v.novelty_id as number | null) ?? null,
    causado: txt(v.accrued).trim() === "S",
    tipoEmpleado: txt(v.employee_type),
    creadoPor: txt(v.created_by),
  };
}

const aParametro = (p: Dto): IParametroContableMenu => ({
  id: p.id as number,
  cuenta: txt(p.account).trim(),
  contrapartida: txt(p.counter_account).trim(),
  centro: txt(p.center).trim(),
  subcentro: txt(p.sub_center).trim(),
  descripcion: txt(p.description),
  activo: txt(p.status).trim() !== "I",
});
const aDtoParametro = (p: IParametroContableMenu) => ({
  account: p.cuenta,
  counter_account: p.contrapartida || null,
  center: p.centro || null,
  sub_center: p.subcentro || null,
  description: p.descripcion || null,
  status: p.activo ? "A" : "I",
});

const aResultado = (r: Dto): IResultadoCausacionMenu => ({
  encabezadoId: (r.header_id as number | null) ?? null,
  vales: n(r.vouchers),
  debito: n(r.debit),
  credito: n(r.credit),
  sinEquivalencia: n(r.without_equivalence),
  resultadoSiesa: txt(r.siesa_result),
});

export const valeMenuPerseo = {
  async centros(): Promise<ICentroMenu[]> {
    const [centros, subcentros] = await Promise.all([listaCruda("/catalogs/cost-centers"), listaCruda("/catalogs/sub-cost-centers")]);
    return centros
      .filter((c) => c.active !== false)
      .map((c) => ({
        codigo: txt(c.code).trim(),
        nombre: txt(c.name),
        subcentros: subcentros
          .filter((s) => s.active !== false && s.cost_center_id === c.id && s.legacy_id != null)
          .map((s) => ({ codigo: String(s.legacy_id), nombre: txt(s.name) })),
      }));
  },
  async vales(empleadoId: number, anio: number, mes: number): Promise<IValeMenu[]> {
    return (await perseoFetch.get<Dto[]>(`${P}/employees/${empleadoId}`, { params: { year: anio, month: mes } })).map(aVale);
  },
  async categoria(empleadoId: number): Promise<ICategoriaMenu> {
    const c = await perseoFetch.get<Dto>(`${P}/employees/${empleadoId}/category`);
    return { valor: n(c.value), salariosMinimos: n(c.minimum_wages), salario: n(c.salary), valorAlmuerzo: n(c.lunch_value) };
  },
  async autorizar(empleadoId: number, fechas: string[], centro: string, subcentro: string, observacion: string): Promise<number> {
    const ids = await perseoFetch.post<number[]>(P, { employee_id: empleadoId, dates: fechas, center: centro, sub_center: subcentro, observation: observacion || null });
    return ids.length;
  },
  async anular(id: number): Promise<void> {
    await perseoFetch.delete(`${P}/${id}`);
  },
  async entregar(empleadoId: number, fecha: string | null): Promise<IValeMenu> {
    return aVale(await perseoFetch.post<Dto>(`${P}/deliveries`, { employee_id: empleadoId, date: fecha }));
  },
  async cancelarEntrega(id: number): Promise<void> {
    await perseoFetch.delete(`${P}/deliveries/${id}`);
  },
  async entregasHoy(): Promise<IValeMenu[]> {
    return (await perseoFetch.get<Dto[]>(`${P}/deliveries/today`)).map(aVale);
  },
  async parametros(): Promise<IParametroContableMenu[]> {
    return (await perseoFetch.get<Dto[]>(`${P}/accounting-parameters`)).map(aParametro);
  },
  async guardarParametro(p: IParametroContableMenu): Promise<IParametroContableMenu> {
    const r = p.id == null
      ? await perseoFetch.post<Dto>(`${P}/accounting-parameters`, aDtoParametro(p))
      : await perseoFetch.put<Dto>(`${P}/accounting-parameters/${p.id}`, aDtoParametro(p));
    return aParametro(r);
  },
  async inactivarParametro(id: number): Promise<void> {
    await perseoFetch.delete(`${P}/accounting-parameters/${id}`);
  },
  async causar(desde: string, hasta: string): Promise<IResultadoCausacionMenu> {
    return aResultado(await perseoFetch.post<Dto>(`${P}/accrual?from=${desde}&to=${hasta}`));
  },
  async externos(desde: string, hasta: string): Promise<IResultadoCausacionMenu> {
    return aResultado(await perseoFetch.post<Dto>(`${P}/externals?from=${desde}&to=${hasta}`));
  },
  async reporteEntregas(meses: number[], fecha: string | null): Promise<IReporteEntregasMenu[]> {
    const q = new URLSearchParams(meses.map((m) => ["months", String(m)]));
    if (fecha) q.set("date", fecha);
    const r = await perseoFetch.get<Dto[]>(`${P}/reports/deliveries?${q}`);
    return r.map((x) => ({ fecha: txt(x.date), categoria: txt(x.category), centro: txt(x.center).trim(), subcentro: txt(x.sub_center).trim(), valor: n(x.value), cantidad: n(x.count) }));
  },
  async reporteExternos(meses: number[]): Promise<IReporteExternosMenu[]> {
    const q = new URLSearchParams(meses.map((m) => ["months", String(m)]));
    const r = await perseoFetch.get<Dto[]>(`${P}/reports/externals?${q}`);
    return r.map((x) => ({ cedula: txt(x.document_number).trim(), cantidad: n(x.count), total: n(x.total), centro: txt(x.center).trim(), subcentro: txt(x.sub_center).trim() }));
  },
};
