import "server-only";

import { ESTADO_VACACIONES, VACACIONES_PROGRAMADAS, historialVacaciones } from "@/server/demo/prestaciones";
import { ServerApiError } from "@/server/lib/types";
import type { IEstadoVacaciones, IPeriodoVacaciones, IVacacionProgramada } from "./types";

/** Estado, programación y asentamiento de vacaciones (Vacaciones del PHP). */
let programadas: IVacacionProgramada[] = [...VACACIONES_PROGRAMADAS];

export const vacacionRepository = {
  async estado(): Promise<IEstadoVacaciones[]> {
    return ESTADO_VACACIONES;
  },
  async programadas(): Promise<IVacacionProgramada[]> {
    return programadas;
  },
  async historial(empleadoId: number): Promise<IPeriodoVacaciones[]> {
    return historialVacaciones(empleadoId);
  },
  async cambiarEstado(ids: number[], estado: "Asentada" | "Reintegrada"): Promise<IVacacionProgramada[]> {
    if (!ids.length) throw new ServerApiError({ message: "Seleccione al menos una programación.", status: 400 });
    if (estado === "Reintegrada" && programadas.some((p) => ids.includes(p.id) && p.estado !== "Asentada"))
      throw new ServerApiError({ message: "Sólo se pueden reintegrar vacaciones asentadas.", status: 409 });
    programadas = programadas.map((p) => (ids.includes(p.id) ? { ...p, estado } : p));
    return programadas;
  },
};
