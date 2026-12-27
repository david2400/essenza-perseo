import "server-only";

import { perseoFetch } from "@/server/lib/server-fetch";
import { txt, type Dto } from "@/server/lib/perseo-catalogos";
import type { ILineaSuplementario, ISuplementarios } from "./types";

const n = (v: unknown) => Number(v ?? 0);
const mapa = (v: unknown) => Object.fromEntries(Object.entries((v ?? {}) as Record<string, unknown>).map(([k, x]) => [k, n(x)]));

const aLinea =
  (tipo: ILineaSuplementario["tipo"]) =>
  (l: Dto, fila: number): ILineaSuplementario => ({
    fila,
    empleadoId: n(l.employee_id),
    cedula: txt(l.document_number),
    nombre: txt(l.name),
    clasificacion: txt(l.classification),
    porcentaje: n(l.percent_apply),
    horas: n(l.hours_range),
    salario: n(l.salary_apply),
    valorHora: n(l.hour_rate),
    valor: n(l.value),
    valorPorHoras: l.value_by_hours === null || l.value_by_hours === undefined ? null : n(l.value_by_hours),
    centro: txt(l.cost_center),
    centroNombre: txt(l.cost_center_name),
    subcentro: txt(l.sub_cost_center),
    subcentroNombre: txt(l.sub_cost_center_name),
    area: txt(l.area),
    cargo: txt(l.job_position),
    puc: txt(l.accounting_plan),
    tipo,
  });

/** Suplementarios del mes: GET /payroll/reports/supplementary (Suplementarios_controller del PHP). */
export const suplementariosPerseo = {
  async obtener(anio: number, mes: number): Promise<ISuplementarios> {
    const r = await perseoFetch.get<Dto>("/payroll/reports/supplementary", { params: { year: anio, month: mes } });
    return {
      anio: n(r.year ?? anio),
      mes: n(r.month ?? mes),
      clasificaciones: ((r.classifications ?? []) as unknown[]).map(txt),
      salario: ((r.salary_based ?? []) as Dto[]).map(aLinea("salario")),
      porHoras: ((r.hourly ?? []) as Dto[]).map(aLinea("horas")),
      empleados: ((r.employees ?? []) as Dto[]).map((e) => ({
        empleadoId: n(e.employee_id),
        cedula: txt(e.document_number),
        nombre: txt(e.name),
        area: txt(e.area),
        cargo: txt(e.job_position),
        horas: mapa(e.hours),
        valores: mapa(e.values),
        totalHoras: n(e.total_hours),
        totalValor: n(e.total_value),
      })),
    };
  },
};
