import "server-only";

import { perseoFetch } from "@/server/lib/server-fetch";
import { txt, type Dto } from "@/server/lib/perseo-catalogos";
import { clientesPorId, nombreCliente } from "@/server/lib/personas";
import type { IConsolidadoHoras, IFiltroHorario, IProgramacionMes, ITurno } from "./types";

const id = (v: unknown) => (v === null || v === undefined || v === "" ? null : Number(v));
const opcional = (v: unknown) => (v === null || v === undefined || v === "" ? null : txt(v));

function aTurno(t: Dto): ITurno {
  return {
    id: Number(t.id),
    tipo: txt(t.shift_type),
    inicio: txt(t.start_at),
    fin: txt(t.end_at),
    minutos: Number(t.total_minutes ?? 0),
    horaExtra: txt(t.overtime),
    estado: txt(t.status).toUpperCase(),
    cruzado: txt(t.crossed),
    periodoCruzado: txt(t.crossed_period),
    voBo: opcional(t.approval),
    fechaVoBo: opcional(t.approved_at),
    voBoFinal: opcional(t.final_approval),
    fechaVoBoFinal: opcional(t.final_approved_at),
    centro: txt(t.cost_center_code),
    subcentro: txt(t.sub_cost_center_code),
    observacion: txt(t.observation),
  };
}

/** Programación del mes: GET /payroll/schedules/{y}/{m}/shifts (getProgramacion del PHP). */
export const horarioPerseo = {
  async obtener(f: IFiltroHorario): Promise<IProgramacionMes> {
    const r = await perseoFetch.get<Dto>(`/payroll/schedules/${f.anio}/${f.mes}/shifts`, {
      params: { business_unit_id: f.unidadId ?? undefined, area_id: f.areaId ?? undefined, employee_id: f.empleadoId ?? undefined },
    });
    const empleados = (r.employees ?? []) as Dto[];
    const personas = await clientesPorId(empleados.map((e) => e.external_person_ref));
    return {
      anio: Number(r.year ?? f.anio),
      mes: Number(r.month ?? f.mes),
      empleados: empleados.map((e) => ({
        empleadoId: Number(e.employee_id),
        cedula: txt(e.document_number),
        nombre: nombreCliente(personas.get(txt(e.external_person_ref))) || `Persona ${txt(e.external_person_ref)}`,
        externo: e.external === true,
        unidadId: id(e.business_unit_id),
        cargoId: id(e.job_position_id),
        areaId: id(e.area_id),
        programadorId: id(e.scheduler_employee_id),
        bloqueado: e.locked === true,
        turnos: ((e.shifts ?? []) as Dto[]).map(aTurno),
      })),
    };
  },
  /** CONSOLIDAR_PROGRAMACION_HORAS del PHP, para todos los empleados que puede ver el usuario. */
  async recalcularHoras(anio: number, mes: number): Promise<IConsolidadoHoras> {
    const r = await perseoFetch.post<Dto>(`/payroll/schedules/${anio}/${mes}/hours`, {});
    return { recalculados: Number(r.recalculated ?? 0), asentados: Number(r.posted ?? 0), errores: ((r.errors ?? []) as unknown[]).map(txt) };
  },
};
