import "server-only";

import { perseoFetch } from "@/server/lib/server-fetch";
import { txt, type Dto } from "@/server/lib/perseo-catalogos";
import type { INuevaVinculacion, IVinculacion } from "./types";

/** Vinculación de personal: /payroll/hiring-requests (VinculacionPersonal del PHP). */
const R = "/payroll/hiring-requests";
const id = (v: unknown) => (v === null || v === undefined || v === "" ? null : Number(v));
const nulo = (v: string) => (v.trim() ? v.trim() : null);

export const aVinculacion = (r: Dto): IVinculacion => ({
  id: Number(r.id),
  fecha: txt(r.requested_at).slice(0, 10),
  estado: txt(r.state) === "Creado" ? "Creado" : "En espera",
  fechaContratacion: r.hired_at ? txt(r.hired_at).slice(0, 10) : null,
  solicitanteId: id(r.requester_employee_id),
  solicitanteCedula: txt(r.requester_document).trim(),
  motivo: txt(r.reason),
  tipoVacante: txt(r.vacancy_type).trim(),
  reemplazadoId: id(r.replaced_employee_id),
  reemplazadoCedula: txt(r.replaced_document).trim(),
  cedula: txt(r.document_number).trim(),
  candidato: txt(r.full_name).trim(),
  celular: txt(r.mobile_phone),
  unidadId: id(r.business_unit_id),
  unidad: txt(r.business_unit),
  areaId: id(r.area_id),
  area: txt(r.area),
  cargoId: id(r.job_position_id),
  cargo: txt(r.job_position),
  tipoContratoId: id(r.contract_type_id),
  tipoContrato: txt(r.contract_type),
  actividad: txt(r.activity),
  salario: Number(r.salary ?? 0),
  fechaInicio: txt(r.start_date).slice(0, 10),
  duracion: txt(r.contract_duration),
  programadorId: id(r.shift_scheduler_employee_id),
  observacion: txt(r.observation),
  vobo: txt(r.vobo),
});

export const vinculacionPerseo = {
  async list(propias: boolean): Promise<IVinculacion[]> {
    return (await perseoFetch.get<Dto[]>(R, { params: { mine: propias } })).map(aVinculacion);
  },
  async crear(v: INuevaVinculacion): Promise<IVinculacion> {
    const cuerpo = {
      reason: v.motivo.trim(),
      business_unit_id: v.unidadId,
      area_id: v.areaId,
      job_position_id: v.cargoId,
      vacancy_type: v.tipoVacante,
      replaced_employee_id: v.tipoVacante === "CN" ? null : v.reemplazadoId,
      first_name: v.nombre1.trim(),
      second_name: nulo(v.nombre2),
      first_last_name: v.apellido1.trim(),
      second_last_name: nulo(v.apellido2),
      document_number: v.cedula.trim(),
      mobile_phone: v.celular.trim(),
      contract_type_id: v.tipoContratoId,
      activity: nulo(v.actividad),
      salary: v.salario,
      start_date: v.fechaInicio,
      contract_duration: v.duracion.trim(),
      observation: nulo(v.observacion),
      shift_scheduler_employee_id: v.programadorId,
      vobo: nulo(v.vobo),
    };
    return aVinculacion(await perseoFetch.post<Dto>(R, cuerpo));
  },
};
