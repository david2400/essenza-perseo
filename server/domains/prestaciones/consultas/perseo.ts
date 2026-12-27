import "server-only";

import { perseoFetch } from "@/server/lib/server-fetch";
import { txt, type Dto } from "@/server/lib/perseo-catalogos";
import type {
  ConceptoPrestacion,
  IAreaPrestacion,
  ICandidatoBonificacion,
  IDetallePrestacion,
  IFilaListadoPrestacion,
  IFiltroPrestacion,
  IGrabarBonificacion,
  ILineaPrestacion,
  IPendientePrima,
  IPersonaAreaPrestacion,
  IResultadoBonificacion,
  IResultadoCesantias,
  IResultadoPrimas,
} from "./types";

/** Consultas de cesantías y primas contra `/api/payroll/social-benefits` (CesantiasYPrimas_controller del PHP). */
const P = "/payroll/social-benefits";
const n = (v: unknown) => Number(v ?? 0);
const nn = (v: unknown) => (v === null || v === undefined ? null : Number(v));
const lista = (v: unknown) => (Array.isArray(v) ? (v as Dto[]) : []);
const mapaMeses = (v: unknown): Record<number, number> => Object.fromEntries(Object.entries((v ?? {}) as Record<string, unknown>).map(([k, x]) => [Number(k), n(x)]));

function params(f: IFiltroPrestacion, extra: Record<string, string | number | null | undefined> = {}) {
  const q = new URLSearchParams();
  const todos: Record<string, string | number | null | undefined> = { year: f.anio, semester: f.semestre, business_unit_id: f.unidadId ?? undefined, source: f.fuente, ...extra };
  for (const [k, v] of Object.entries(todos)) if (v !== undefined && v !== null && v !== "") q.set(k, String(v));
  return q.toString();
}

const aLinea = (l: Dto): ILineaPrestacion => ({
  concepto: txt(l.concept),
  fechaMovimiento: txt(l.movement_date),
  desde: txt(l.period_start),
  hasta: txt(l.period_end),
  cantidad: n(l.quantity),
  devengado: n(l.earned),
  deducido: n(l.deducted),
  novedadId: nn(l.novelty_id),
});
const aCandidato = (c: Dto): ICandidatoBonificacion => ({
  empleadoId: n(c.employee_id),
  cedula: txt(c.document_number).trim(),
  nombre: txt(c.name).trim(),
  anios: n(c.years),
  inicioContrato: txt(c.contract_start),
  salario: n(c.salary),
  valor: n(c.value),
});

export const consultaPrestacionPerseo = {
  async resultadoCesantias(f: IFiltroPrestacion): Promise<IResultadoCesantias> {
    const r = await perseoFetch.get<Dto>(`${P}/severance/results?${params({ ...f, semestre: undefined })}`);
    return {
      unidades: lista(r.units).map((u) => ({
        unidadId: n(u.business_unit_id),
        unidad: txt(u.business_unit_name),
        cesantias: n(u.severance),
        intereses: n(u.interest),
        cantidadCesantias: n(u.severance_count),
        cantidadIntereses: n(u.interest_count),
      })),
      cantidadCesantias: n(r.severance_count),
      cantidadIntereses: n(r.interest_count),
    };
  },
  async resultadoPrimas(f: IFiltroPrestacion): Promise<IResultadoPrimas> {
    const r = await perseoFetch.get<Dto>(`${P}/premium/results?${params(f)}`);
    return {
      unidades: lista(r.units).map((u) => ({ unidadId: n(u.business_unit_id ?? u.id), unidad: txt(u.business_unit_name ?? u.name), valor: n(u.amount), cantidad: n(u.count) })),
      total: n(r.total),
      cantidad: n(r.count),
      pendientes: lista(r.pending).map((u) => ({ unidadId: n(u.business_unit_id ?? u.id), unidad: txt(u.business_unit_name ?? u.name), cantidad: n(u.count) })),
    };
  },
  async areas(concepto: ConceptoPrestacion, f: IFiltroPrestacion): Promise<IAreaPrestacion[]> {
    const r = await perseoFetch.get<Dto[]>(`${P}/areas?${params(f, { concept: concepto })}`);
    return r.map((a) => ({ unidadId: n(a.business_unit_id), areaId: n(a.area_id), area: txt(a.area_name), valor: n(a.amount), personas: n(a.people) }));
  },
  async personasArea(concepto: ConceptoPrestacion, areaId: number, f: IFiltroPrestacion): Promise<IPersonaAreaPrestacion[]> {
    const r = await perseoFetch.get<Dto[]>(`${P}/areas/${areaId}/employees?${params(f, { concept: concepto })}`);
    return r.map((p) => ({
      empleadoId: n(p.employee_id),
      cedula: txt(p.document_number).trim(),
      nombre: txt(p.name).trim(),
      inicioContrato: txt(p.contract_start),
      valor: n(p.amount),
      cantidad: n(p.quantity),
      salario: n(p.salary),
    }));
  },
  async pendientesPrima(anio: number, semestre: number, unidadId: number): Promise<IPendientePrima[]> {
    const r = await perseoFetch.get<Dto[]>(`${P}/premium/pending?year=${anio}&semester=${semestre}&business_unit_id=${unidadId}`);
    return r.map((p) => ({
      empleadoId: n(p.employee_id),
      cedula: txt(p.document_number).trim(),
      nombre: txt(p.name).trim(),
      inicioContrato: txt(p.contract_start),
      finContrato: txt(p.contract_end),
      salario: n(p.salary),
      tipoContrato: txt(p.contract_type),
      inicioUltimoPeriodo: txt(p.last_period_start),
      finUltimoPeriodo: txt(p.last_period_end),
    }));
  },
  async listado(tipo: "C" | "P", f: IFiltroPrestacion): Promise<IFilaListadoPrestacion[]> {
    const r = await perseoFetch.get<Dto[]>(`${P}/listing?${params(tipo === "C" ? { ...f, semestre: undefined } : f, { type: tipo })}`);
    return r.map((x) => ({
      empleadoId: n(x.employee_id),
      cedula: txt(x.document_number).trim(),
      nombre: txt(x.name).trim(),
      unidad: txt(x.business_unit),
      area: txt(x.area),
      cargo: txt(x.position),
      salario: n(x.salary),
      inicioContrato: txt(x.contract_start),
      devengado: n(x.earned),
      deducido: n(x.deducted),
      cesantias: n(x.severance),
      intereses: n(x.interest),
      cantidad: n(x.quantity),
    }));
  },
  async detalle(tipo: "C" | "P", empleadoId: number, anio: number, semestre: number): Promise<IDetallePrestacion> {
    const d = await perseoFetch.get<Dto>(`${P}/employees/${empleadoId}/detail?type=${tipo}&year=${anio}&semester=${semestre}`);
    const w = d.worked_days as Dto | null | undefined;
    return {
      empleadoId: n(d.employee_id),
      tipo: txt(d.type) === "P" ? "P" : "C",
      diasTrabajados: w ? { desde: txt(w.from), hasta: txt(w.to), dias: n(w.days), baseSalario: txt(w.salary_basis), salario: n(w.salary) } : null,
      lineas: lista(d.lines).map(aLinea),
      embargos: lista(d.garnishments).map(aLinea),
      deducciones: lista(d.deductions).map(aLinea),
      anticipos: lista(d.advances).map((a) => ({
        fechaSolicitud: txt(a.requested_on),
        desde: txt(a.from),
        hasta: txt(a.to),
        salarioBase: n(a.base_salary),
        cesantiasPagadas: n(a.severance_paid),
        cesantiasAcumuladas: n(a.accumulated_severance),
        interesesAcumulados: n(a.accumulated_interest),
      })),
      licencias: lista(d.unpaid_leave).map((l) => ({ desde: txt(l.period_start), hasta: txt(l.period_end), cantidad: n(l.quantity), concepto: txt(l.concept), novedadId: nn(l.novelty_id) })),
      promedio: lista(d.average).map((m) => ({ codigo: nn(m.concept_legacy_id), concepto: txt(m.concept), meses: mapaMeses(m.months) })),
      totalesMes: mapaMeses(d.month_totals),
      promedioMensual: n(d.monthly_average),
      promedioConSalario: d.average_with_salary === true,
    };
  },
  async quinquenios(anio: number): Promise<ICandidatoBonificacion[]> {
    return (await perseoFetch.get<Dto[]>(`${P}/five-year-bonus?year=${anio}`)).map(aCandidato);
  },
  async extralegales(anio: number, semestre: number): Promise<ICandidatoBonificacion[]> {
    return (await perseoFetch.get<Dto[]>(`${P}/extralegal-premium?year=${anio}&semester=${semestre}`)).map(aCandidato);
  },
  async grabar(clase: "quinquenio" | "extralegal", g: IGrabarBonificacion): Promise<IResultadoBonificacion> {
    const r = await perseoFetch.post<Dto>(`${P}/${clase === "quinquenio" ? "five-year-bonus" : "extralegal-premium"}`, {
      effective_date: g.fechaAfecta,
      year: g.anio,
      semester: g.semestre ?? null,
      items: g.items.map((i) => ({ employee_id: i.empleadoId, value: i.valor })),
    });
    return { creadas: n(r.created), mensaje: txt(r.message) };
  },
};
