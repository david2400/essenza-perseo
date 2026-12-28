import "server-only";

import { perseoFetch } from "@/server/lib/server-fetch";
import { txt, type Dto } from "@/server/lib/perseo-catalogos";
import type { IAsignacionServicio, IServicioOrganizacion } from "./types";

const P = "/payroll/organization-services";
const n = (v: unknown) => Number(v ?? 0);
const aServicio = (x: Dto): IServicioOrganizacion => ({ id: n(x.id), nombre: txt(x.name).trim(), activo: x.active !== false });
const aAsignacion = (x: Dto): IAsignacionServicio => ({
  id: n(x.id),
  empleadoId: n(x.employee_id),
  cedula: txt(x.document_number).trim(),
  servicioId: n(x.service_id),
  servicio: txt(x.service).trim(),
});

export const servicioPerseo = {
  async servicios(soloActivos = false): Promise<IServicioOrganizacion[]> {
    return (await perseoFetch.get<Dto[]>(P, { params: soloActivos ? { active_only: true } : undefined })).map(aServicio);
  },
  async crear(nombre: string, activo: boolean): Promise<IServicioOrganizacion> {
    return aServicio(await perseoFetch.post<Dto>(P, { name: nombre, active: activo }));
  },
  async actualizar(id: number, cambios: { nombre?: string; activo?: boolean }): Promise<IServicioOrganizacion> {
    return aServicio(await perseoFetch.put<Dto>(`${P}/${id}`, { name: cambios.nombre, active: cambios.activo }));
  },
  async asignaciones(servicioId?: number): Promise<IAsignacionServicio[]> {
    return (await perseoFetch.get<Dto[]>(`${P}/assignments`, { params: servicioId ? { service_id: servicioId } : undefined })).map(aAsignacion);
  },
  async asignar(empleadoId: number, servicioId: number): Promise<void> {
    await perseoFetch.put(`/payroll/employees/${empleadoId}/organization-service`, { service_id: servicioId });
  },
  async quitar(empleadoId: number): Promise<void> {
    await perseoFetch.delete(`/payroll/employees/${empleadoId}/organization-service`);
  },
};
