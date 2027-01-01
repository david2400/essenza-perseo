import "server-only";

import { perseoFetch } from "@/server/lib/server-fetch";
import { listaCruda, txt, type Dto } from "@/server/lib/perseo-catalogos";
import type { ICentroContable, IConceptoContable, IDistribucion, IFilaPlan, IGrupoConceptos, IGrupoConceptosDetalle, INuevaDistribucion, IPlanCuentas, IPlanCuentasDetalle, IPlanCuentasForm, TipoDistribucion } from "./types";

const n = (v: unknown) => Number(v ?? 0);
const nn = (v: unknown) => (v === null || v === undefined ? null : Number(v));
const aGrupo = (x: Dto): IGrupoConceptos => ({ codigo: n(x.code), nombre: txt(x.name).trim(), activo: x.active !== false });
const aDistribucion = (x: Dto): IDistribucion => ({
  id: n(x.id),
  tipo: txt(x.distribution_type).trim() as TipoDistribucion,
  empleadoId: nn(x.employee_id),
  cedula: txt(x.document_number).trim(),
  conceptoId: nn(x.concept_id),
  conceptoCodigo: nn(x.concept_code),
  conceptoNombre: txt(x.concept_name).trim(),
  centro: txt(x.center).trim(),
  subcentro: txt(x.sub_center).trim(),
  frecuencia: txt(x.frequency).trim() === "U" ? "U" : "I",
  anio: nn(x.apply_year),
  mes: nn(x.apply_month),
  detalle: ((x.details as Dto[] | undefined) ?? []).map((d) => ({ centro: txt(d.center).trim(), subcentro: txt(d.sub_center).trim(), porcentaje: n(d.percentage), plan: nn(d.plan_code) })),
});

const PLANES = "/payroll/accounting-plans";
const aPlan = (x: Dto): IPlanCuentas => ({ codigo: n(x.code), nombre: txt(x.name).trim() });
const aPlanDetalle = (x: Dto): IPlanCuentasDetalle => ({
  ...aPlan(x),
  lineas: ((x.lines as Dto[] | undefined) ?? []).map((l) => {
    const nat = txt(l.nature).trim();
    return {
      grupoId: n(l.concept_group_id),
      abreviado: txt(l.concept_short_code).trim(),
      cuenta: txt(l.account).trim(),
      naturaleza: nat === "D" || nat === "C" ? nat : "",
      centro: txt(l.center).trim(),
      subcentro: txt(l.sub_center).trim(),
      contrapartida: txt(l.counter_account).trim(),
      centroContrapartida: txt(l.counter_center),
      subcentroContrapartida: txt(l.counter_sub_center),
    };
  }),
});
const deFormulario = (d: IPlanCuentasForm) => ({
  name: d.nombre,
  lines: d.lineas.map((l) => ({
    concept_group_id: l.grupoId,
    concept_short_code: l.abreviado || null,
    account: l.cuenta,
    nature: l.naturaleza || null,
    center: l.centro || null,
    sub_center: l.subcentro || null,
    counter_account: l.contrapartida || null,
    counter_center: l.centroContrapartida ? Number(l.centroContrapartida) : null,
    counter_sub_center: l.subcentroContrapartida ? Number(l.subcentroContrapartida) : null,
  })),
});

/** Planes de cuentas (PucAfecta_controller), grupos de conceptos (GrupoConceptos_controller) y distribución contable (Distribucion_controller). */
export const catalogoContablePerseo = {
  async planes(): Promise<IPlanCuentas[]> {
    return (await perseoFetch.get<Dto[]>(PLANES)).map(aPlan);
  },
  async filasPlan(): Promise<IFilaPlan[]> {
    return (await perseoFetch.get<Dto[]>(`${PLANES}/rows`)).map((x) => ({ grupoId: n(x.concept_group_id), abreviado: txt(x.concept_short_code).trim(), nombre: txt(x.name).trim() }));
  },
  async plan(codigo: number): Promise<IPlanCuentasDetalle> {
    return aPlanDetalle(await perseoFetch.get<Dto>(`${PLANES}/${codigo}`));
  },
  async guardarPlan(codigo: number | null, d: IPlanCuentasForm): Promise<IPlanCuentas> {
    const cuerpo = deFormulario(d);
    return aPlan(codigo === null ? await perseoFetch.post<Dto>(PLANES, cuerpo) : await perseoFetch.put<Dto>(`${PLANES}/${codigo}`, cuerpo));
  },
  async inactivarPlan(codigo: number): Promise<void> {
    await perseoFetch.post(`${PLANES}/${codigo}/inactivate`, {});
  },
  async grupos(): Promise<IGrupoConceptos[]> {
    return (await perseoFetch.get<Dto[]>("/payroll/concept-groups")).map(aGrupo);
  },
  async grupo(codigo: number): Promise<IGrupoConceptosDetalle> {
    const r = await perseoFetch.get<Dto>(`/payroll/concept-groups/${codigo}`);
    return { ...aGrupo(r), conceptos: ((r.concepts as Dto[] | undefined) ?? []).map((c) => ({ conceptoId: nn(c.concept_id), codigo: nn(c.code), nombre: txt(c.name).trim() })) };
  },
  async crearGrupo(codigo: number, nombre: string): Promise<IGrupoConceptos> {
    return aGrupo(await perseoFetch.post<Dto>("/payroll/concept-groups", { code: codigo, name: nombre }));
  },
  async actualizarGrupo(codigo: number, nombre: string, activo: boolean): Promise<IGrupoConceptos> {
    return aGrupo(await perseoFetch.put<Dto>(`/payroll/concept-groups/${codigo}`, { name: nombre, active: activo }));
  },
  async distribuciones(): Promise<IDistribucion[]> {
    return (await perseoFetch.get<Dto[]>("/payroll/accounting-distributions")).map(aDistribucion);
  },
  async crearDistribucion(d: INuevaDistribucion): Promise<IDistribucion[]> {
    const r = await perseoFetch.post<Dto[]>("/payroll/accounting-distributions", {
      distribution_type: d.tipo,
      employee_id: d.empleadoId,
      concept_ids: d.conceptoIds,
      center: d.centro || null,
      sub_center: d.subcentro || null,
      frequency: d.frecuencia,
      apply_year: d.anio,
      apply_month: d.mes,
      details: d.detalle.map((l) => ({ center: l.centro, sub_center: l.subcentro, percentage: l.porcentaje, plan_code: l.plan })),
    });
    return r.map(aDistribucion);
  },
  async inactivarDistribucion(id: number): Promise<void> {
    await perseoFetch.post(`/payroll/accounting-distributions/${id}/inactivation`, {});
  },
  async conceptos(): Promise<IConceptoContable[]> {
    return (await listaCruda("/payroll/concepts")).filter((c) => c.active !== false).map((c) => ({ id: n(c.id), codigo: txt(c.code), nombre: txt(c.name) }));
  },
  /** Centros (código) y subcentros (código del legado, legacy_id), como los guarda la distribución. */
  async centros(): Promise<ICentroContable[]> {
    const [centros, subcentros] = await Promise.all([listaCruda("/catalogs/cost-centers"), listaCruda("/catalogs/sub-cost-centers")]);
    return centros
      .filter((c) => c.active !== false)
      .map((c) => ({
        codigo: txt(c.code).trim(),
        nombre: txt(c.name),
        subcentros: subcentros.filter((s) => s.active !== false && s.cost_center_id === c.id && s.legacy_id != null).map((s) => ({ codigo: String(s.legacy_id), nombre: txt(s.name) })),
      }));
  },
};
