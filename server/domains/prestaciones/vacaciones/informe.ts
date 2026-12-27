import "server-only";

import { vacacionGestionRepository as g } from "./gestion";
import type { IFilaReporteVacaciones, IPendienteVacaciones } from "./types";

/** Informe de vacaciones de un funcionario: estado causado (GET /pending) e historial de periodos (GET /report). */
export interface IInformeVacacionesFuncionario {
  estado: IPendienteVacaciones | null;
  periodos: IFilaReporteVacaciones[];
}

const hoyBogota = () => new Date(Date.now() - 5 * 3600_000).toISOString().slice(0, 10);

export async function informeVacacionesFuncionario(empleadoId: number): Promise<IInformeVacacionesFuncionario> {
  const hasta = hoyBogota();
  const [pendientes, periodos] = await Promise.all([
    g.pendientes({ hasta, empleadoId, unidades: [] }),
    // date_type 2 = por fecha del periodo causado; desde 1900 para traer toda la historia del empleado.
    g.reporte(empleadoId, 2, "1900-01-01", hasta),
  ]);
  return {
    estado: pendientes.find((p) => p.empleadoId === empleadoId) ?? pendientes[0] ?? null,
    periodos: [...periodos].sort((a, b) => a.inicioPeriodo.localeCompare(b.inicioPeriodo) || a.inicioDisfrute.localeCompare(b.inicioDisfrute)),
  };
}
