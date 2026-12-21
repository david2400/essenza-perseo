import "server-only";

import { perseoFetch } from "@/server/lib/server-fetch";
import { txt, type Dto } from "@/server/lib/perseo-catalogos";
import type { IConceptoRetro, IEquivalenciaRetro, IResultadoRetro, ISimulacionRetro, ISolicitudRetro } from "./types";

/** Retroactivos contra `/api/payroll/retroactive` (Retroactivo_controller del PHP). */
const P = "/payroll/retroactive";
const n = (v: unknown) => Number(v ?? 0);
const nn = (v: unknown) => (v === null || v === undefined ? null : Number(v));

const aDto = (s: ISolicitudRetro) => ({
  business_unit_ids: s.unidades,
  employee_ids: s.empleados,
  action: s.accion,
  salary_bases: s.basesSalario,
  condition: s.condicion,
  base1: s.base1,
  base2: s.condicion === "between" ? s.base2 : null,
  increase_type: s.tipoAumento,
  increase_value: s.valorAumento,
  from_month: s.mesDesde,
  to_month: s.mesHasta,
  from_period: s.periodoDesde,
  change_date: s.fechaCambio || null,
  yearly_change: s.cambioAnio,
  ignored_concepts: [],
});

const aEquivalencia = (e: Dto): IEquivalenciaRetro => ({
  conceptoId: n(e.concept_id),
  concepto: txt(e.concept_name),
  equivalenteId: n(e.equivalent_concept_id),
  equivalente: txt(e.equivalent_name),
});

const aResultado = (r: Dto): IResultadoRetro => ({
  mensaje: txt(r.message),
  cambiosSalario: ((r.salary_changes ?? []) as Dto[]).map((c) => ({
    empleadoId: n(c.employee_id),
    salarioAnterior: n(c.previous_salary),
    salarioNuevo: n(c.new_salary),
    horaAnterior: n(c.previous_hourly_rate),
    horaNueva: n(c.new_hourly_rate),
  })),
  novedades: ((r.novelties ?? []) as Dto[]).map((x) => ({ empleadoId: n(x.employee_id), novedadId: n(x.novelty_id), conceptoId: n(x.concept_id), fecha: txt(x.date), valor: n(x.value) })),
});

export const retroactivoPerseo = {
  async conceptos(): Promise<IConceptoRetro[]> {
    return (await perseoFetch.get<Dto[]>(`${P}/concepts`)).map((c) => ({ conceptoId: n(c.concept_id), codigo: nn(c.legacy_id), nombre: txt(c.name) }));
  },
  async equivalencias(): Promise<IEquivalenciaRetro[]> {
    return (await perseoFetch.get<Dto[]>(`${P}/equivalences`)).map(aEquivalencia);
  },
  async guardarEquivalencias(eqs: IEquivalenciaRetro[]): Promise<IEquivalenciaRetro[]> {
    const r = await perseoFetch.put<Dto[]>(`${P}/equivalences`, eqs.map((e) => ({ concept_id: e.conceptoId, equivalent_concept_id: e.equivalenteId })));
    return r.map(aEquivalencia);
  },
  async simular(s: ISolicitudRetro): Promise<ISimulacionRetro> {
    const r = await perseoFetch.post<Dto>(`${P}/simulation`, aDto(s));
    return {
      empleados: n(r.employees),
      lineas: ((r.lines ?? []) as Dto[]).map((l) => ({
        empleadoId: n(l.employee_id),
        cedula: txt(l.document_number).trim(),
        nombre: txt(l.full_name).trim(),
        baseSalario: txt(l.salary_basis),
        baseActual: n(l.current_base),
        salarioNuevo: n(l.new_salary),
        factor: n(l.factor),
        total: n(l.total),
        conceptos: ((l.concepts ?? []) as Dto[]).map((c) => ({
          conceptoId: n(c.concept_id),
          codigo: nn(c.legacy_id),
          nombre: txt(c.name),
          pagado: n(c.paid),
          ajuste: n(c.adjustment),
          horas: n(c.hours),
          equivalenteId: nn(c.equivalent_concept_id),
        })),
      })),
      resumen: ((r.summary ?? []) as Dto[]).map((c) => ({
        conceptoId: n(c.concept_id),
        nombre: txt(c.name),
        ajuste: n(c.adjustment),
        equivalenteId: nn(c.equivalent_concept_id),
        equivalente: c.equivalent_name == null ? null : txt(c.equivalent_name),
      })),
      equivalenciasCompletas: r.equivalences_complete === true,
      omitidos: ((r.skipped_employees ?? []) as unknown[]).map(n),
    };
  },
  async ajustarSalario(s: ISolicitudRetro): Promise<IResultadoRetro> {
    return aResultado(await perseoFetch.post<Dto>(`${P}/salary-adjustment`, aDto(s)));
  },
  async grabar(s: ISolicitudRetro): Promise<IResultadoRetro> {
    return aResultado(await perseoFetch.post<Dto>(P, aDto(s)));
  },
};
