import "server-only";

import { modoDemo } from "@/server/lib/fuente-datos";
import { ServerApiError } from "@/server/lib/types";
import { claveMes, empleadosDemo, voBoDemo, voBoFinalDemo } from "../demo-estado";
import { ejecucionPerseo, rango } from "./perseo";
import type { IEjecucionDia, IFiltroEjecucion, Quincena } from "./types";

/** Ejemplo: lo programado es lo que tiene VoBo; lo ejecutado, los turnos no anulados (±10 %). */
function ejecucionDemo(f: IFiltroEjecucion): IEjecucionDia[] {
  const { desde, hasta } = rango(f.anio, f.mes, f.quincena);
  const vobo = voBoDemo.get(claveMes(f.anio, f.mes)) ?? new Set<number>();
  const final = voBoFinalDemo.get(claveMes(f.anio, f.mes)) ?? new Set<number>();
  const filas = new Map<string, IEjecucionDia>();
  for (const e of empleadosDemo(f.anio, f.mes)) {
    if (f.unidades.length && !f.unidades.includes(e.unidadId ?? -1)) continue;
    if (f.voBoFinal !== "todos" && (f.voBoFinal === "aprobado") !== final.has(e.empleadoId)) continue;
    const [id, grupo] = f.agrupar === "persona" ? [String(e.empleadoId), `${e.cedula} · ${e.nombre}`] : f.agrupar === "jefes" ? [String(e.programadorId ?? 0), e.programadorId ? `Programador ${e.programadorId}` : "Sin Programador"] : ["1", "Todos"];
    for (const t of e.turnos) {
      const dia = t.inicio.slice(0, 10);
      if (dia < desde || dia > hasta || t.estado === "C") continue;
      const k = `${id}|${dia}`;
      const fila = filas.get(k) ?? { grupoId: id, grupo, dia, programados: 0, ejecutados: 0 };
      if (vobo.has(e.empleadoId)) fila.programados += t.minutos;
      fila.ejecutados += t.minutos + ((t.id % 7) - 3) * 12;
      filas.set(k, fila);
    }
  }
  return [...filas.values()].sort((a, b) => a.grupo.localeCompare(b.grupo) || a.dia.localeCompare(b.dia));
}

export const ejecucionRepository = {
  async obtener(f: IFiltroEjecucion): Promise<IEjecucionDia[]> {
    return modoDemo() ? ejecucionDemo(f) : ejecucionPerseo.obtener(f);
  },
  /** VoBo final (aprobacionGerenteEjecutado): marca o quita VoBoFinal en los turnos del mes o la quincena. */
  async voBoFinal(anio: number, mes: number, empleadoIds: number[], quincena: Quincena, quitar: boolean): Promise<number> {
    if (!empleadoIds.length) throw new ServerApiError({ message: "Seleccione al menos un empleado.", status: 400 });
    if (!modoDemo()) return ejecucionPerseo.voBoFinal(anio, mes, empleadoIds, quincena, quitar);
    const s = voBoFinalDemo.get(claveMes(anio, mes)) ?? new Set<number>();
    empleadoIds.forEach((i) => (quitar ? s.delete(i) : s.add(i)));
    voBoFinalDemo.set(claveMes(anio, mes), s);
    return empleadoIds.length;
  },
};
