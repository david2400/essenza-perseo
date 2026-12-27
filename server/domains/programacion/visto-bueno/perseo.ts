import "server-only";

import { perseoFetch } from "@/server/lib/server-fetch";
import { txt, type Dto } from "@/server/lib/perseo-catalogos";
import { clientesPorId, nombreCliente } from "@/server/lib/personas";
import type { AgruparVoBo, IFiltroVoBo, IResultadoVoBo, IVoBoMes } from "./types";

const lista = (xs: number[]) => (xs.length ? xs.join(",") : undefined);
const horas = (v: unknown) => Object.fromEntries(Object.entries((v ?? {}) as Record<string, unknown>).map(([k, n]) => [k, Number(n ?? 0)]));
const opcional = (v: unknown) => (v === null || v === undefined || v === "" ? null : txt(v));

/** Visto bueno de la programación: /payroll/schedules/{y}/{m}/approval (aprobacionGerente del PHP). */
export const voboPerseo = {
  async obtener(f: IFiltroVoBo): Promise<IVoBoMes> {
    const r = await perseoFetch.get<Dto>(`/payroll/schedules/${f.anio}/${f.mes}/approval`, {
      params: {
        group_by: f.agrupar,
        approved: f.aprobados,
        status: f.estado,
        job_position_ids: lista(f.cargos),
        area_ids: lista(f.areas),
        scheduler_ids: lista(f.programadores),
        worker_type: f.tipoTrabajador,
        business_unit_id: f.unidadId ?? undefined,
      },
    });
    const grupos = (r.groups ?? []) as Dto[];
    const personas = await clientesPorId(grupos.flatMap((g) => ((g.employees ?? []) as Dto[]).map((e) => e.external_person_ref)));
    return {
      anio: Number(r.year ?? f.anio),
      mes: Number(r.month ?? f.mes),
      anioPago: Number(r.hours_period_year ?? 0),
      mesPago: Number(r.hours_period_month ?? 0),
      aprobados: r.approved === true,
      agrupar: (txt(r.group_by).toLowerCase() || f.agrupar) as AgruparVoBo,
      grupos: grupos.map((g) => ({
        id: txt(g.group_id),
        etiqueta: txt(g.group_label),
        empleados: Number(g.employee_count ?? 0),
        horas: horas(g.hours),
        total: Number(g.total ?? 0),
        detalle: ((g.employees ?? []) as Dto[]).map((e) => ({
          empleadoId: Number(e.employee_id),
          cedula: txt(e.document_number),
          nombre: nombreCliente(personas.get(txt(e.external_person_ref))) || `Persona ${txt(e.external_person_ref)}`,
          externo: e.external === true,
          dias: Number(e.days ?? 0),
          noches: Number(e.nights ?? 0),
          festivos: Number(e.holidays ?? 0),
          horas: horas(e.hours),
          total: Number(e.total ?? 0),
          voBo: opcional(e.approval),
          fechaVoBo: opcional(e.approved_at),
        })),
      })),
      totales: horas(r.totals),
      total: Number(r.total ?? 0),
    };
  },
  async aprobar(anio: number, mes: number, empleadoIds: number[]): Promise<IResultadoVoBo> {
    const r = await perseoFetch.post<Dto>(`/payroll/schedules/${anio}/${mes}/approval`, { employee_ids: empleadoIds });
    return { turnos: Number(r.shifts_updated ?? 0), copiados: Number(r.shifts_copied ?? 0), borrados: 0 };
  },
  async quitar(anio: number, mes: number, empleadoIds: number[]): Promise<IResultadoVoBo> {
    const r = await perseoFetch.delete<Dto>(`/payroll/schedules/${anio}/${mes}/approval`, { body: { employee_ids: empleadoIds } });
    return { turnos: Number(r.shifts_updated ?? 0), copiados: 0, borrados: Number(r.budget_shifts_deleted ?? 0) };
  },
};
