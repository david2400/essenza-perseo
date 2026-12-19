import "server-only";

import { perseoFetch } from "@/server/lib/server-fetch";
import { idDe, nombreDe, txt, type Dto } from "@/server/lib/perseo-catalogos";
import { identidadEmpleados } from "@/server/domains/gestion-humana/empleados/perseo";
import type { EstadoContrato, IContrato, IOtroSi, IRetiro } from "./types";

/**
 * Contratos contra `/api/payroll/contracts` de perseo_java.
 * - Otro sí: POST /{id}/amendments (el backend crea el contrato nuevo y deja el anterior REEMPLAZADO).
 * - Edición sin otro sí: PUT /{id}.
 * - Retiro: POST /{id}/terminate. La validación de nómina aprobada la aplica el backend.
 */
const ESTADO: Record<string, EstadoContrato> = { ACTIVO: "A", EN_RETIRO: "X", TERMINADO: "R", REEMPLAZADO: "I", SUSPENDIDO: "I", ANULADO: "I" };
const fecha = (v: unknown) => (v ? txt(v).slice(0, 10) : null);

/** Número de contrato y de otro sí: los contratos raíz se numeran por fecha; cada enmienda suma 1 al otro sí. */
function numerar(contratos: Dto[]): Map<number, { nro: number; otroSi: number }> {
  const porId = new Map(contratos.map((c) => [c.id as number, c]));
  const raiz = (c: Dto): Dto => (c.amendment_of_id && porId.has(c.amendment_of_id as number) ? raiz(porId.get(c.amendment_of_id as number)!) : c);
  const profundidad = (c: Dto): number => (c.amendment_of_id && porId.has(c.amendment_of_id as number) ? 1 + profundidad(porId.get(c.amendment_of_id as number)!) : 0);
  const raices = contratos.filter((c) => raiz(c) === c).sort((a, b) => txt(a.start_date).localeCompare(txt(b.start_date)));
  const nroRaiz = new Map<Dto, number>();
  const contador = new Map<number, number>();
  for (const r of raices) {
    const n = (contador.get(r.employee_id as number) ?? 0) + 1;
    contador.set(r.employee_id as number, n);
    nroRaiz.set(r, n);
  }
  return new Map(contratos.map((c) => [c.id as number, { nro: nroRaiz.get(raiz(c)) ?? 1, otroSi: profundidad(c) }]));
}

async function aContrato(c: Dto, numero: { nro: number; otroSi: number }, ident: Map<number, { nombre: string; cedula: string }>): Promise<IContrato> {
  const quien = ident.get(c.employee_id as number);
  const terminado = c.status === "TERMINADO" || c.status === "EN_RETIRO";
  return {
    id: c.id as number,
    empleadoId: c.employee_id as number,
    empleado: quien?.nombre ?? "",
    cedula: quien?.cedula ?? "",
    nro: numero.nro,
    otroSi: numero.otroSi,
    fechaInicio: fecha(c.start_date) ?? "",
    fechaFin: fecha(c.end_date),
    tipo: (await nombreDe("/catalogs/contract-types", c.contract_type_id)) || txt(c.contract_type),
    jornada: (await nombreDe("/catalogs/work-schedules", c.work_schedule_id)) || txt(c.work_schedule),
    salario: Number(c.salary ?? 0),
    valorHora: Number(c.hourly_rate ?? 0),
    unidad: await nombreDe("/catalogs/business-units", c.business_unit_id),
    area: await nombreDe("/catalogs/areas", c.area_id),
    cargo: (await nombreDe("/catalogs/job-positions", c.job_position_id)) || txt(c.position),
    // perseo_java no expone la auditoría del contrato en esta respuesta (ver /api/payroll/audit-log).
    creadoPor: "",
    fechaCreacion: "",
    fechaRetiro: terminado ? fecha(c.end_date) : null,
    usuarioRetiro: null,
    motivoRetiro: c.status === "REEMPLAZADO" ? "Otro sí" : (await nombreDe("/catalogs/termination-reasons", c.termination_reason_id)) || null,
    observacion: txt(c.observation),
    estado: ESTADO[txt(c.status)] ?? "I",
  };
}

async function mapear(contratos: Dto[]): Promise<IContrato[]> {
  const [ident, numeros] = [await identidadEmpleados(), numerar(contratos)];
  return Promise.all(contratos.map((c) => aContrato(c, numeros.get(c.id as number)!, ident)));
}

/** Cuerpo de UpdateContractDto a partir del contrato actual y los cambios de la pantalla. */
async function cuerpo(actual: Dto, p: IOtroSi): Promise<Dto> {
  return {
    salary: p.salario,
    salary_type: actual.salary_type,
    contract_type_id: (await idDe("/catalogs/contract-types", p.tipo)) ?? actual.contract_type_id,
    work_schedule_id: (await idDe("/catalogs/work-schedules", p.jornada)) ?? actual.work_schedule_id,
    job_position_id: (await idDe("/catalogs/job-positions", p.cargo)) ?? actual.job_position_id,
    business_unit_id: (await idDe("/catalogs/business-units", p.unidad)) ?? actual.business_unit_id,
    area_id: (await idDe("/catalogs/areas", p.area)) ?? actual.area_id,
    cost_center_id: actual.cost_center_id,
    sub_cost_center_id: actual.sub_cost_center_id,
    start_date: p.fechaInicio || actual.start_date,
    end_date: p.fechaFin || null,
    clear_end_date: !p.fechaFin,
    observation: p.observacion || null,
  };
}

export const contratoPerseo = {
  async list(): Promise<IContrato[]> {
    return mapear(await perseoFetch.get<Dto[]>("/payroll/contracts"));
  },
  async porEmpleado(empleadoId: number): Promise<IContrato[]> {
    const r = await mapear(await perseoFetch.get<Dto[]>(`/payroll/contracts/employee/${empleadoId}`));
    return r.sort((a, b) => b.nro - a.nro || b.otroSi - a.otroSi);
  },
  async otroSi(p: IOtroSi): Promise<IContrato> {
    const actual = await perseoFetch.get<Dto>(`/payroll/contracts/${p.contratoId}`);
    const nuevo = await perseoFetch.post<Dto>(`/payroll/contracts/${p.contratoId}/amendments`, await cuerpo(actual, p));
    return (await contratoPerseo.porEmpleado(nuevo.employee_id as number)).find((c) => c.id === nuevo.id)!;
  },
  async actualizar(p: IOtroSi): Promise<IContrato> {
    const actual = await perseoFetch.get<Dto>(`/payroll/contracts/${p.contratoId}`);
    const r = await perseoFetch.put<Dto>(`/payroll/contracts/${p.contratoId}`, await cuerpo(actual, p));
    return (await contratoPerseo.porEmpleado(r.employee_id as number)).find((c) => c.id === r.id)!;
  },
  async retirar(p: IRetiro): Promise<IContrato> {
    const r = await perseoFetch.post<Dto>(`/payroll/contracts/${p.contratoId}/terminate`, {
      termination_date: p.fechaRetiro,
      termination_reason_id: await idDe("/catalogs/termination-reasons", p.motivo),
    });
    return (await contratoPerseo.porEmpleado(r.employee_id as number)).find((c) => c.id === r.id)!;
  },
};
