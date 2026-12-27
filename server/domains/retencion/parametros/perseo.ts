import "server-only";

import { perseoFetch } from "@/server/lib/server-fetch";
import type { Dto } from "@/server/lib/perseo-catalogos";
import type { INuevoRango, IParametrosRetencion, IRangoRetencion } from "./types";

/** Parámetros y rangos de retención: /payroll/withholding (Retencion_controller del PHP). */
const W = "/payroll/withholding";
const n = (v: unknown) => Number(v ?? 0);

const aParametros = (r: Dto): IParametrosRetencion => ({
  anio: n(r.year),
  uvt: n(r.uvt_value),
  limiteViviendaUvt: n(r.housing_limit_uvt),
  limiteDependienteUvt: n(r.dependent_limit_uvt),
  limiteDependientePct: n(r.dependent_limit_pct),
  limiteSaludUvt: n(r.health_limit_uvt),
  limiteAfcPct: n(r.afc_limit_pct),
  limiteAfcUvt: n(r.afc_limit_uvt),
  limiteRentaTrabajoUvt: n(r.work_income_limit_uvt),
  rentaTrabajoPct: n(r.work_income_pct),
  maxDescuentoPct: n(r.max_discount_pct),
  maxDescuentoUvt: r.max_discount_uvt === null || r.max_discount_uvt === undefined ? null : n(r.max_discount_uvt),
});
// max_discount_uvt no se envía: perseo_java lo deja como está (el PHP no lo edita).
const aDto = (p: IParametrosRetencion) => ({
  year: p.anio,
  uvt_value: p.uvt,
  housing_limit_uvt: p.limiteViviendaUvt,
  dependent_limit_uvt: p.limiteDependienteUvt,
  dependent_limit_pct: p.limiteDependientePct,
  health_limit_uvt: p.limiteSaludUvt,
  afc_limit_pct: p.limiteAfcPct,
  afc_limit_uvt: p.limiteAfcUvt,
  work_income_limit_uvt: p.limiteRentaTrabajoUvt,
  work_income_pct: p.rentaTrabajoPct,
  max_discount_pct: p.maxDescuentoPct,
});
const aRango = (r: Dto): IRangoRetencion => ({ id: n(r.id), anio: n(r.year), desde: n(r.from_uvt), hasta: n(r.up_to_uvt), tarifa: n(r.rate), uvtAdicionales: n(r.plus_uvt) });

export const parametroRetencionPerseo = {
  async list(): Promise<IParametrosRetencion[]> {
    return (await perseoFetch.get<Dto[]>(`${W}/parameters`)).map(aParametros);
  },
  async crear(p: IParametrosRetencion): Promise<IParametrosRetencion> {
    return aParametros(await perseoFetch.post<Dto>(`${W}/parameters`, aDto(p)));
  },
  async actualizar(p: IParametrosRetencion): Promise<IParametrosRetencion> {
    return aParametros(await perseoFetch.put<Dto>(`${W}/parameters/${p.anio}`, aDto(p)));
  },
  async eliminar(anio: number): Promise<void> {
    await perseoFetch.delete(`${W}/parameters/${anio}`);
  },
  async rangos(): Promise<IRangoRetencion[]> {
    return (await perseoFetch.get<Dto[]>(`${W}/brackets`)).map(aRango);
  },
  async agregarRangos(anio: number, rangos: INuevoRango[]): Promise<IRangoRetencion[]> {
    const body = rangos.map((r) => ({ from_uvt: r.desde, up_to_uvt: r.hasta, rate: r.tarifa, plus_uvt: r.uvtAdicionales }));
    return (await perseoFetch.post<Dto[]>(`${W}/brackets/${anio}`, body)).map(aRango);
  },
  async eliminarRango(id: number): Promise<void> {
    await perseoFetch.delete(`${W}/brackets/${id}`);
  },
  async eliminarRangosAnio(anio: number): Promise<number> {
    const r = await perseoFetch.delete<Dto>(`${W}/brackets?year=${anio}`);
    return n(r?.deleted);
  },
};
