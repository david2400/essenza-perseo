import "server-only";

import { perseoFetch } from "@/server/lib/server-fetch";
import { txt, type Dto } from "@/server/lib/perseo-catalogos";
import type { IActualizacion, IEstudioPendiente } from "./types";

/** Actualización de datos: /payroll/employee-data-updates (ActualizacionEmpleados del PHP). */
const R = "/payroll/employee-data-updates";
const unir = (...xs: unknown[]) => xs.map((x) => txt(x).trim()).filter(Boolean).join(" ");
const id = (v: unknown) => (v === null || v === undefined || v === "" ? null : Number(v));

export const actualizacionPerseo = {
  async pendientes(): Promise<IActualizacion[]> {
    return (await perseoFetch.get<Dto[]>(R)).map((r) => ({
      id: Number(r.id),
      empleadoId: id(r.employee_id),
      cedula: txt(r.document_number).trim(),
      nombre: unir(r.first_name, r.second_name, r.first_last_name, r.second_last_name),
      unidad: txt(r.business_unit),
      area: txt(r.area),
      cargo: txt(r.job_position),
      fecha: txt(r.modified_at),
    }));
  },
  async estudios(): Promise<IEstudioPendiente[]> {
    return (await perseoFetch.get<Dto[]>(`${R}/studies`)).map((r) => ({
      estudioId: Number(r.education_id),
      empleadoId: Number(r.employee_id),
      cedula: txt(r.document_number).trim(),
      tipo: txt(r.education_type),
      titulo: txt(r.degree_title),
      institucion: txt(r.institution),
      periodos: id(r.periods),
      tipoPeriodo: txt(r.period_type),
      finalizado: r.completed === true,
      unidad: txt(r.business_unit),
      area: txt(r.area),
      cargo: txt(r.job_position),
    }));
  },
  /** Lo que propuso el empleado (snake_case crudo); 400 "Datos ya actualizados" si no hay pendiente. */
  async propuesta(cedula: string): Promise<Dto> {
    return perseoFetch.get<Dto>(`${R}/by-document/${encodeURIComponent(cedula)}`);
  },
  async marcarAplicada(idSolicitud: number): Promise<void> {
    await perseoFetch.post(`${R}/${idSolicitud}/applied`);
  },
  async aprobarEstudio(empleadoId: number, estudioId: number): Promise<void> {
    await perseoFetch.post(`/payroll/employees/${empleadoId}/education/${estudioId}/approve`);
  },
};
