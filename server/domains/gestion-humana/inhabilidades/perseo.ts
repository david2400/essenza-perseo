import "server-only";

import { perseoFetch } from "@/server/lib/server-fetch";
import { txt, type Dto } from "@/server/lib/perseo-catalogos";
import { ServerApiError } from "@/server/lib/types";
import { identidadEmpleados } from "@/server/domains/gestion-humana/empleados/perseo";
import type { IFiltroInhabilidades, IInhabilidad } from "./types";

async function aRegistro(d: Dto): Promise<IInhabilidad> {
  const quien = (await identidadEmpleados()).get(d.employee_id as number);
  return {
    id: d.id as number,
    empleadoId: d.employee_id as number,
    cedula: txt(d.document_number) || quien?.cedula || "",
    nombre: quien?.nombre ?? "",
    mes: Number(d.period_month),
    anio: Number(d.period_year),
    mesReporte: Number(d.report_month ?? d.period_month),
    fechaIngreso: d.entry_date ? txt(d.entry_date).slice(0, 10) : null,
    archivo: txt(d.file_name),
  };
}

export const inhabilidadPerseo = {
  /** GET /payroll/disqualification-checks?year&month (ReporteInhabilidades). */
  async list(f: IFiltroInhabilidades): Promise<IInhabilidad[]> {
    if (!f.mes) {
      const meses = await Promise.all(Array.from({ length: 12 }, (_, i) => perseoFetch.get<Dto[]>("/payroll/disqualification-checks", { params: { year: f.anio, month: i + 1 } })));
      return Promise.all(meses.flat().map(aRegistro));
    }
    return Promise.all((await perseoFetch.get<Dto[]>("/payroll/disqualification-checks", { params: { year: f.anio, month: f.mes } })).map(aRegistro));
  },
  /** POST multipart /payroll/employees/{id}/disqualification-checks (Inhabilidades_controller::crear). */
  async cargar(cedula: string, mes: number, anio: number, fechaIngreso: string | null, archivo: File): Promise<IInhabilidad> {
    const empleado = [...(await identidadEmpleados()).entries()].find(([, v]) => v.cedula === cedula);
    if (!empleado) throw new ServerApiError({ message: `No existe un empleado con identificación ${cedula}.`, status: 404 });
    const datos = new FormData();
    datos.append("month", String(mes));
    datos.append("year", String(anio));
    if (fechaIngreso) datos.append("entry_date", fechaIngreso);
    datos.append("file", archivo, archivo.name);
    return aRegistro(await perseoFetch.post<Dto>(`/payroll/employees/${empleado[0]}/disqualification-checks`, datos));
  },
  async urlDescarga(r: Pick<IInhabilidad, "id" | "empleadoId">): Promise<string | null> {
    return (await perseoFetch.post<{ url: string }>(`/payroll/employees/${r.empleadoId}/disqualification-checks/${r.id}/download-url`)).url;
  },
  async eliminar(r: Pick<IInhabilidad, "id" | "empleadoId">): Promise<void> {
    await perseoFetch.delete(`/payroll/employees/${r.empleadoId}/disqualification-checks/${r.id}`);
  },
};
