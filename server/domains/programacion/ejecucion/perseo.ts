import "server-only";

import { perseoFetch } from "@/server/lib/server-fetch";
import { txt, type Dto } from "@/server/lib/perseo-catalogos";
import type { IEjecucionDia, IFiltroEjecucion, Quincena } from "./types";

const dos = (n: number) => String(n).padStart(2, "0");

/** Rango de fechas del mes o de la quincena (1-15 / 16-fin), como en programacionVsEjecucion. */
export function rango(anio: number, mes: number, quincena: Quincena): { desde: string; hasta: string } {
  const ultimo = new Date(Date.UTC(anio, mes, 0)).getUTCDate();
  const [d1, d2] = quincena === 1 ? [1, 15] : quincena === 2 ? [16, ultimo] : [1, ultimo];
  return { desde: `${anio}-${dos(mes)}-${dos(d1)}`, hasta: `${anio}-${dos(mes)}-${dos(d2)}` };
}

/** Ejecutado vs programado: GET /payroll/schedules/execution (minutos por grupo y día). */
export const ejecucionPerseo = {
  async obtener(f: IFiltroEjecucion): Promise<IEjecucionDia[]> {
    const { desde, hasta } = rango(f.anio, f.mes, f.quincena);
    const r = await perseoFetch.get<Dto>("/payroll/schedules/execution", {
      params: {
        from: desde,
        to: hasta,
        period: f.quincena,
        group_by: f.agrupar,
        business_unit_ids: f.unidades.length ? f.unidades.join(",") : undefined,
        final_approval: f.voBoFinal,
      },
    });
    return ((r.days ?? []) as Dto[]).map((d) => ({
      grupoId: txt(d.group_id),
      grupo: txt(d.group_label),
      dia: txt(d.day).slice(0, 10),
      programados: Number(d.scheduled_minutes ?? 0),
      ejecutados: Number(d.executed_minutes ?? 0),
    }));
  },
  async voBoFinal(anio: number, mes: number, empleadoIds: number[], quincena: Quincena, quitar: boolean): Promise<number> {
    const ruta = `/payroll/schedules/${anio}/${mes}/final-approval`;
    const body = { employee_ids: empleadoIds, period: quincena };
    const r = quitar ? await perseoFetch.delete<Dto>(ruta, { body }) : await perseoFetch.post<Dto>(ruta, body);
    return Number(r.updated ?? 0);
  },
};
