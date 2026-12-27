import "server-only";

import { modoDemo } from "@/server/lib/fuente-datos";
import { ServerApiError } from "@/server/lib/types";
import { claveMes, empleadosDemo, voBoDemo } from "../demo-estado";
import { voboPerseo } from "./perseo";
import type { IEmpleadoVoBo, IFiltroVoBo, IGrupoVoBo, IResultadoVoBo, IVoBoMes } from "./types";

const sumar = (a: Record<string, number>, b: Record<string, number>) => {
  for (const [k, v] of Object.entries(b)) a[k] = (a[k] ?? 0) + v;
  return a;
};

/** Totales de ejemplo: horas de cada turno no anulado; las de noche (19:00 o después) van a HN. */
function voBoDemoMes(f: IFiltroVoBo): IVoBoMes {
  const empleados = empleadosDemo(f.anio, f.mes).filter((e) => (!f.unidadId || e.unidadId === f.unidadId) && (f.tipoTrabajador === "todos" || (f.tipoTrabajador === "externos") === e.externo));
  const filas: (IEmpleadoVoBo & { programadorId: number | null })[] = empleados
    .map((e) => {
      const turnos = e.turnos.filter((t) => t.estado !== "C" && (f.estado === "todos" || t.estado === f.estado.toUpperCase()));
      const horas: Record<string, number> = {};
      for (const t of turnos) {
        const k = Number(t.inicio.slice(11, 13)) >= 19 ? "HN" : t.minutos > 480 ? "HED" : "ORDINARIAS";
        horas[k] = (horas[k] ?? 0) + t.minutos / 60;
      }
      const vobo = turnos.find((t) => t.voBo);
      return {
        empleadoId: e.empleadoId,
        cedula: e.cedula,
        nombre: e.nombre,
        externo: e.externo,
        dias: new Set(turnos.map((t) => t.inicio.slice(0, 10))).size,
        noches: turnos.filter((t) => Number(t.inicio.slice(11, 13)) >= 19).length,
        festivos: turnos.filter((t) => new Date(`${t.inicio.slice(0, 10)}T00:00:00Z`).getUTCDay() === 0).length,
        horas,
        total: Object.values(horas).reduce((s, v) => s + v, 0),
        voBo: vobo?.voBo ?? null,
        fechaVoBo: vobo?.fechaVoBo ?? null,
        programadorId: e.programadorId,
      };
    })
    .filter((x) => x.total > 0 && !!x.voBo === f.aprobados);
  const clave = (x: (typeof filas)[number]) => (f.agrupar === "persona" ? String(x.empleadoId) : f.agrupar === "jefes" ? String(x.programadorId ?? 0) : "1");
  const etiqueta = (x: (typeof filas)[number]) =>
    f.agrupar === "persona" ? `${x.cedula} · ${x.nombre}` : f.agrupar === "jefes" ? (x.programadorId ? `Programador ${x.programadorId}` : "Sin Programador") : "Todos";
  const grupos = new Map<string, IGrupoVoBo>();
  for (const x of filas) {
    const g = grupos.get(clave(x)) ?? { id: clave(x), etiqueta: etiqueta(x), empleados: 0, horas: {}, total: 0, detalle: [] };
    g.empleados++;
    sumar(g.horas, x.horas);
    g.total += x.total;
    const { programadorId: _p, ...emp } = x;
    g.detalle.push(emp);
    grupos.set(g.id, g);
  }
  const lista = [...grupos.values()];
  const siguiente = new Date(Date.UTC(f.anio, f.mes, 1));
  return {
    anio: f.anio,
    mes: f.mes,
    anioPago: siguiente.getUTCFullYear(),
    mesPago: siguiente.getUTCMonth() + 1,
    aprobados: f.aprobados,
    agrupar: f.agrupar,
    grupos: lista,
    totales: lista.reduce((a, g) => sumar(a, g.horas), {} as Record<string, number>),
    total: lista.reduce((s, g) => s + g.total, 0),
  };
}

const validarIds = (ids: number[]) => {
  if (!ids.length) throw new ServerApiError({ message: "Seleccione al menos un empleado.", status: 400 });
};

/** Visto bueno de la programación del mes (copia lo programado a presupuesto). */
export const voboRepository = {
  async obtener(f: IFiltroVoBo): Promise<IVoBoMes> {
    return modoDemo() ? voBoDemoMes(f) : voboPerseo.obtener(f);
  },
  async aprobar(anio: number, mes: number, empleadoIds: number[]): Promise<IResultadoVoBo> {
    validarIds(empleadoIds);
    if (!modoDemo()) return voboPerseo.aprobar(anio, mes, empleadoIds);
    const s = voBoDemo.get(claveMes(anio, mes)) ?? new Set<number>();
    empleadoIds.forEach((i) => s.add(i));
    voBoDemo.set(claveMes(anio, mes), s);
    return { turnos: empleadoIds.length, copiados: empleadoIds.length, borrados: 0 };
  },
  async quitar(anio: number, mes: number, empleadoIds: number[]): Promise<IResultadoVoBo> {
    validarIds(empleadoIds);
    if (!modoDemo()) return voboPerseo.quitar(anio, mes, empleadoIds);
    const s = voBoDemo.get(claveMes(anio, mes));
    empleadoIds.forEach((i) => s?.delete(i));
    return { turnos: empleadoIds.length, copiados: 0, borrados: empleadoIds.length };
  },
};
