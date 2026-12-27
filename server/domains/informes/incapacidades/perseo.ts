import "server-only";

import { perseoFetch } from "@/server/lib/server-fetch";
import { txt, type Dto } from "@/server/lib/perseo-catalogos";
import type { AlcanceIc, IDetalleIc, IMensualIc, IPoblacionIc, IPoblacionMesIc } from "./types";

/** Informe de incapacidades contra `/payroll/incapacity-receivables/reports` (último año). */
const R = "/payroll/incapacity-receivables/reports";
const n = (v: unknown) => Number(v ?? 0);

export const informeIcPerseo = {
  async mensual(alcance: AlcanceIc): Promise<IMensualIc[]> {
    return (await perseoFetch.get<Dto[]>(`${R}/monthly`, { params: { scope: alcance } })).map((r) => ({ anio: n(r.year), mes: n(r.month), clase: txt(r.kind), cantidad: n(r.count), valor: n(r.value) }));
  },
  async poblacion(alcance: AlcanceIc, anio: number, mes: number): Promise<IPoblacionIc[]> {
    return (await perseoFetch.get<Dto[]>(`${R}/population`, { params: { scope: alcance, year: anio, month: mes } })).map((r) => ({ clase: txt(r.kind), cantidad: n(r.count) }));
  },
  async poblacionMes(alcance: AlcanceIc): Promise<IPoblacionMesIc[]> {
    return (await perseoFetch.get<Dto[]>(`${R}/population-by-month`, { params: { scope: alcance } })).map((r) => ({
      anio: n(r.year),
      mes: n(r.month),
      tipoIc: r.incapacity_type === null || r.incapacity_type === undefined ? null : n(r.incapacity_type),
      cantidad: n(r.count),
    }));
  },
  async detalle(alcance: AlcanceIc): Promise<IDetalleIc[]> {
    return (await perseoFetch.get<Dto[]>(`${R}/detail`, { params: { scope: alcance } })).map((r) => ({
      empleadoId: n(r.employee_id),
      cedula: txt(r.document_number),
      area: txt(r.area),
      cargo: txt(r.job_position),
      inicio: txt(r.start),
      fin: txt(r.end),
      dias: n(r.days),
      tipoProfesional: txt(r.professional_type),
      clase: txt(r.kind),
      diagnostico: txt(r.diagnosis),
      anio: n(r.year),
      mes: n(r.month),
      creadoEn: txt(r.created_at),
      creadoPor: txt(r.created_by),
    }));
  },
};
