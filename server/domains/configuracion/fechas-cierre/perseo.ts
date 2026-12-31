import "server-only";

import { perseoFetch } from "@/server/lib/server-fetch";
import { listaCruda, txt, type Dto } from "@/server/lib/perseo-catalogos";
import type { IFiltroCierre, IJornadaCierre, INuevaVentana, IVentanaCierre } from "./types";

/** Fechas de cierre (FechasCierres del PHP): consulta, creación por jornada y año, e inicio sugerido. */
const aVentana = (x: Dto): IVentanaCierre => ({
      id: Number(x.id),
      jornadaId: x.work_schedule_id === null || x.work_schedule_id === undefined ? null : Number(x.work_schedule_id),
      jornada: txt(x.work_schedule),
      anio: Number(x.year),
      mes: Number(x.month),
      periodo: Number(x.period ?? 0),
      inicio: txt(x.start_date).slice(0, 10),
      fin: txt(x.end_date).slice(0, 10),
});

export const fechaCierrePerseo = {
  async list(f: IFiltroCierre): Promise<IVentanaCierre[]> {
    const r = await perseoFetch.get<Dto[]>("/payroll/closing-windows", {
      params: { work_schedule_id: f.jornadaId ?? undefined, year: f.anio ?? undefined, date: f.fecha ?? undefined },
    });
    return r.map(aVentana);
  },
  async jornadas(): Promise<IJornadaCierre[]> {
    return (await listaCruda("/catalogs/work-schedules")).map((j) => ({ id: Number(j.id), nombre: txt(j.name), quincenal: j.closing_cycle === "BIWEEKLY" }));
  },
  /** FechasCierres_controller::crear: reemplaza todo el año de la jornada. */
  async reemplazar(jornadaId: number, anio: number, filas: INuevaVentana[]): Promise<IVentanaCierre[]> {
    const r = await perseoFetch.put<Dto[]>(
      `/payroll/closing-windows/${jornadaId}/${anio}`,
      filas.map((f) => ({ month: f.mes, period: f.periodo, start_date: f.inicio, end_date: f.fin })),
    );
    return r.map(aVentana);
  },
  /** Día siguiente al último cierre del año anterior (listarUltimoRegistro). */
  async siguienteInicio(jornadaId: number, anio: number): Promise<string | null> {
    const r = await perseoFetch.get<Dto>(`/payroll/closing-windows/${jornadaId}/${anio}/next-start`);
    return r?.start_date ? txt(r.start_date).slice(0, 10) : null;
  },
};
