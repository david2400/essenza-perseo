import "server-only";

import { perseoFetch } from "@/server/lib/server-fetch";
import { type Dto } from "@/server/lib/perseo-catalogos";
import { aTablaReporte } from "@/server/domains/archivos/transferencias/perseo";
import type {
  FuenteNomina,
  IFiltroDetalleEstadistica,
  IFiltroListadoNovedades,
  IFiltroNominaContable,
  IFiltroNominaReporte,
  IFiltroNovedadesPagadas,
  IFiltroResumenAnual,
  IParametrosEstadistica,
  IReporteNomina,
  ITablaReporte,
} from "./types";

/** Reportes de solo lectura contra `/payroll/outputs/reports` (ReporteNomina, ReporteNominaContable, ReportesNovedades, ReporteFuncionario). */
const R = "/payroll/outputs/reports";
const lista = (xs: (number | string)[]) => (xs.length ? xs.join(",") : undefined);

const aReporteNomina = (r: Dto): IReporteNomina => ({ fuente: (r.source as FuenteNomina | null) ?? null, tabla: aTablaReporte(r.table as Dto) });
const paramsNomina = (f: IFiltroNominaReporte) => ({ unitId: f.unidadId ?? undefined, source: f.fuente ?? undefined, conceptIds: lista(f.conceptos), includeConcepts: f.incluir, nature: f.naturaleza });

export const reportePerseo = {
  async nominaResumen(f: IFiltroNominaReporte): Promise<IReporteNomina> {
    return aReporteNomina(await perseoFetch.get<Dto>(`${R}/payroll/${f.anio}/${f.mes}`, { params: paramsNomina(f) }));
  },
  async nominaDetalle(areaId: number, f: IFiltroNominaReporte): Promise<IReporteNomina> {
    return aReporteNomina(await perseoFetch.get<Dto>(`${R}/payroll/${f.anio}/${f.mes}/areas/${areaId}`, { params: paramsNomina(f) }));
  },
  async resumenAnual(f: IFiltroResumenAnual): Promise<ITablaReporte> {
    return aTablaReporte(
      await perseoFetch.get<Dto>(`${R}/payroll/annual-summary`, {
        params: { unitId: f.unidadId ?? undefined, employeeIds: lista(f.empleados), from: f.desde, to: f.hasta, latestContractOnly: f.soloContratoActual, activeOnly: f.soloActivos },
      }),
    );
  },
  async nominaContable(f: IFiltroNominaContable): Promise<ITablaReporte> {
    return aTablaReporte(
      await perseoFetch.get<Dto>(`${R}/accounting/payroll/${f.anio}/${f.mes}`, {
        params: { unitId: f.unidadId ?? undefined, source: f.fuente ?? undefined, conceptIds: lista(f.conceptos), includeConcepts: f.incluir, nature: f.naturaleza, centers: lista(f.centros) },
      }),
    );
  },
  async contratosActivos(): Promise<number> {
    return Number((await perseoFetch.get<Dto>(`${R}/active-contracts`)).count ?? 0);
  },
  async novedadesPagadas(anio: number, mes: number, f: IFiltroNovedadesPagadas): Promise<ITablaReporte[]> {
    return (
      await perseoFetch.get<Dto[]>(`${R}/novelties/${anio}/${mes}`, {
        params: { unitIds: lista(f.unidades), statuses: lista(f.estados), conceptKinds: lista(f.tiposConcepto), conceptIds: lista(f.conceptos), payrollMatch: f.nomina },
      })
    ).map(aTablaReporte);
  },
  async listadoNovedades(anio: number, mes: number, f: IFiltroListadoNovedades): Promise<ITablaReporte> {
    return aTablaReporte(
      await perseoFetch.get<Dto>(`${R}/novelties/${anio}/${mes}/list`, {
        params: { unitIds: lista(f.unidades), areaIds: lista(f.areas), employeeId: f.empleadoId ?? undefined, statuses: lista(f.estados), conceptIds: lista(f.conceptos) },
      }),
    );
  },
  async quinquenios(anio: number, mes: number): Promise<ITablaReporte[]> {
    return (await perseoFetch.get<Dto[]>(`${R}/five-year-bonus/${anio}/${mes}`)).map(aTablaReporte);
  },
  // ---------------------------------------------------------------- estadística 2005A
  async parametrosEstadistica(): Promise<IParametrosEstadistica> {
    const r = await perseoFetch.get<Record<string, number[]>>(`${R}/statistics-2005a/parameters`);
    return { salario: r.salario ?? [], prestacional: r.prestacional ?? [], bonificaciones: r.bonificaciones ?? [] };
  },
  async generarEstadistica(desde: string, hasta: string, p: IParametrosEstadistica): Promise<number> {
    const r = await perseoFetch.post<Dto>(`${R}/statistics-2005a`, { start: desde, end: hasta, salary: p.salario, benefits: p.prestacional, bonuses: p.bonificaciones });
    return Number(r.rows ?? 0);
  },
  async reporteEstadistica(desde: string, hasta: string): Promise<ITablaReporte> {
    return aTablaReporte(await perseoFetch.get<Dto>(`${R}/statistics-2005a`, { params: { start: desde, end: hasta } }));
  },
  async detalleEstadistica(f: IFiltroDetalleEstadistica): Promise<ITablaReporte> {
    return aTablaReporte(
      await perseoFetch.get<Dto>(`${R}/statistics-2005a/detail`, { params: { start: f.desde, end: f.hasta, center: f.centro, subCenter: f.subcentro, linkType: f.tipoVinculacion, sex: f.sexo, level: f.nivel } }),
    );
  },
  async estadisticaCerrada(desde: string, hasta: string): Promise<boolean> {
    return (await perseoFetch.get<Dto>(`${R}/statistics-2005a/closed`, { params: { start: desde, end: hasta } })).closed === true;
  },
  async cerrarEstadistica(desde: string, hasta: string): Promise<boolean> {
    const q = new URLSearchParams({ start: desde, end: hasta });
    return (await perseoFetch.post<Dto>(`${R}/statistics-2005a/close?${q}`)).closed === true;
  },
};
