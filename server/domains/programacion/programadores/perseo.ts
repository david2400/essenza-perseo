import "server-only";

import { perseoFetch } from "@/server/lib/server-fetch";
import { txt, type Dto } from "@/server/lib/perseo-catalogos";
import type { IEmpleadoProgramado, IFiltroProgramados, IProgramadorTurnos, IReemplazoNomenclatura } from "./types";

/** Programador de turnos contra `/payroll/shift-schedulers` (ProgramadorTurnos del PHP). */
const S = "/payroll/shift-schedulers";
const id = (v: unknown) => (v === null || v === undefined ? null : Number(v));
const lista = (xs: number[]) => (xs.length ? xs.join(",") : undefined);

export const programadorPerseo = {
  async programadores(): Promise<IProgramadorTurnos[]> {
    return (await perseoFetch.get<Dto[]>(S)).map((r) => ({ empleadoId: Number(r.employee_id), cedula: txt(r.document_number) }));
  },
  async empleados(f: IFiltroProgramados): Promise<IEmpleadoProgramado[]> {
    const r = await perseoFetch.get<Dto[]>(`${S}/employees`, { params: { jobPositionIds: lista(f.cargos), areaIds: lista(f.areas), schedulerIds: lista(f.programadores), employeeId: f.empleadoId ?? undefined } });
    return r.map((x) => ({
      empleadoId: Number(x.employee_id),
      cedula: txt(x.document_number),
      programadorId: id(x.scheduler_employee_id),
      programadorCedula: txt(x.scheduler_document),
      cargoId: id(x.job_position_id),
      externo: x.external === true,
    }));
  },
  async reasignar(empleados: number[], programadorId: number): Promise<number> {
    return Number((await perseoFetch.post<Dto>(`${S}/assignments`, { employee_ids: empleados, scheduler_employee_id: programadorId })).updated ?? 0);
  },
  async nomenclatura(): Promise<IReemplazoNomenclatura[]> {
    return (await perseoFetch.get<Dto[]>(`${S}/nomenclature`)).map((r) => ({ buscar: txt(r.search), reemplazar: txt(r.replace) }));
  },
  async guardarNomenclatura(pares: IReemplazoNomenclatura[]): Promise<IReemplazoNomenclatura[]> {
    return (await perseoFetch.put<Dto[]>(`${S}/nomenclature`, pares.map((p) => ({ search: p.buscar, replace: p.reemplazar })))).map((r) => ({ buscar: txt(r.search), reemplazar: txt(r.replace) }));
  },
};
