import "server-only";

import { perseoFetch } from "@/server/lib/server-fetch";
import { txt, type Dto } from "@/server/lib/perseo-catalogos";
import type { EtapaAprendiz, IDatosPeriodoAprendiz, IPeriodoAprendiz } from "./types";

const P = "/payroll/apprentice-periods";
const aPeriodo = (x: Dto): IPeriodoAprendiz => ({
  id: Number(x.id),
  empleadoId: Number(x.employee_id),
  cedula: txt(x.document_number).trim(),
  etapa: (txt(x.stage).trim().toUpperCase() === "PRODUCTIVA" ? "PRODUCTIVA" : "LECTIVA") as EtapaAprendiz,
  porcentaje: Number(x.salary_percentage ?? 0),
  inicio: x.stage_start_date ? txt(x.stage_start_date).slice(0, 10) : null,
  fin: x.stage_end_date ? txt(x.stage_end_date).slice(0, 10) : null,
  activo: x.active !== false,
});
const aDto = (d: IDatosPeriodoAprendiz) => ({
  employee_id: d.empleadoId,
  stage: d.etapa,
  salary_percentage: d.porcentaje,
  stage_start_date: d.inicio,
  stage_end_date: d.fin,
  active: d.activo,
});

/** AprendizPeriodo_controller: listar, crear, editar e inactivar. */
export const aprendizPerseo = {
  async list(empleadoId?: number): Promise<IPeriodoAprendiz[]> {
    return (await perseoFetch.get<Dto[]>(P, { params: empleadoId ? { employee_id: empleadoId } : undefined })).map(aPeriodo);
  },
  async crear(d: IDatosPeriodoAprendiz): Promise<IPeriodoAprendiz> {
    return aPeriodo(await perseoFetch.post<Dto>(P, aDto(d)));
  },
  async actualizar(id: number, d: IDatosPeriodoAprendiz): Promise<IPeriodoAprendiz> {
    return aPeriodo(await perseoFetch.put<Dto>(`${P}/${id}`, aDto(d)));
  },
  async inactivar(id: number): Promise<IPeriodoAprendiz> {
    return aPeriodo(await perseoFetch.post<Dto>(`${P}/${id}/inactivation`, {}));
  },
};
