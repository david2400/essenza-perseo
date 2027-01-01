import "server-only";

import { modoDemo } from "@/server/lib/fuente-datos";
import { empleadosDemo } from "../demo-estado";
import { horarioPerseo } from "./perseo";
import type { IConsolidadoHoras, IFiltroHorario, IProgramacionMes } from "./types";

/**
 * Programación de turnos del mes (solo lectura). La edición de turnos (guardar, reprogramar,
 * compensar, doble turno) sigue en el PHP: perseo_java aún no la expone.
 */
export const horarioRepository = {
  async obtener(f: IFiltroHorario): Promise<IProgramacionMes> {
    if (!modoDemo()) return horarioPerseo.obtener(f);
    const empleados = empleadosDemo(f.anio, f.mes).filter((e) => (!f.unidadId || e.unidadId === f.unidadId) && (!f.empleadoId || e.empleadoId === f.empleadoId));
    return { anio: f.anio, mes: f.mes, empleados };
  },
  async recalcularHoras(anio: number, mes: number): Promise<IConsolidadoHoras> {
    if (!modoDemo()) return horarioPerseo.recalcularHoras(anio, mes);
    return { recalculados: empleadosDemo(anio, mes).length, asentados: 0, errores: [] };
  },
};
