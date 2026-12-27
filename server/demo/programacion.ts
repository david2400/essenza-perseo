/** @format */

import "server-only";
import { ACTIVOS, UNIDADES, azar, elegir } from "./base";
import type { IBloqueo, ITurno } from "@/server/domains/programacion/types";

/**
 * Datos de ejemplo de la programación de turnos (PERSEO_DEMO=true), con la misma forma que
 * /payroll/schedules: turnos como intervalos, horas por clasificación y minutos por día.
 */

/** Plantillas de turno: tipo, hora de inicio, duración en horas. */
const PLANTILLAS = [
  { tipo: "M", inicio: 7, horas: 6 },
  { tipo: "T", inicio: 13, horas: 6 },
  { tipo: "N", inicio: 19, horas: 12 },
  { tipo: "C", inicio: 7, horas: 12 },
] as const;
/** Rotación por empleado: índice de plantilla o null (descanso). */
const ROTACION = [0, 0, 1, 1, 2, null, null] as const;

const dos = (n: number) => String(n).padStart(2, "0");
const fechaHora = (anio: number, mes: number, dia: number, hora: number) => {
  const d = new Date(Date.UTC(anio, mes - 1, dia, hora));
  return `${d.getUTCFullYear()}-${dos(d.getUTCMonth() + 1)}-${dos(d.getUTCDate())}T${dos(d.getUTCHours())}:00:00`;
};

/** Empleados con programación de ejemplo (los primeros 40 activos) y su programador. */
export const PROGRAMADOS = ACTIVOS.slice(0, 40).map((e, i) => ({
  empleado: e,
  unidadId: (i % UNIDADES.length) + 1,
  programadorId: ACTIVOS[40 + (i % 3)]?.id ?? null,
  externo: i % 9 === 8,
}));

/** Turnos de un empleado en el mes: rotación desfasada por posición. */
export function turnosDemo(posicion: number, anio: number, mes: number, voBo: Set<number>): ITurno[] {
  const dias = new Date(Date.UTC(anio, mes, 0)).getUTCDate();
  const r = azar(anio * 100 + mes + posicion);
  const aprobado = voBo.has(PROGRAMADOS[posicion]!.empleado.id);
  const turnos: ITurno[] = [];
  for (let d = 1; d <= dias; d++) {
    const p = ROTACION[(d + posicion) % ROTACION.length];
    if (p === null || p === undefined) continue;
    const t = PLANTILLAS[p]!;
    turnos.push({
      id: (posicion + 1) * 1000 + d,
      tipo: t.tipo,
      inicio: fechaHora(anio, mes, d, t.inicio),
      fin: fechaHora(anio, mes, d, t.inicio + t.horas),
      minutos: t.horas * 60,
      horaExtra: t.horas > 8 ? "S" : "N",
      // En el PHP los turnos nacen en A; P es balanceo y el VoBo los deja todos en A.
      estado: r() < 0.03 ? "C" : aprobado || r() >= 0.15 ? "A" : "P",
      cruzado: "",
      periodoCruzado: "",
      voBo: aprobado ? "demo" : null,
      fechaVoBo: aprobado ? fechaHora(anio, mes, 1, 8) : null,
      voBoFinal: null,
      fechaVoBoFinal: null,
      centro: elegir(r, ["1001", "1002", "2001"]),
      subcentro: "01",
      observacion: "",
    });
  }
  return turnos;
}

/** Bloqueos de los últimos meses. */
export const BLOQUEOS: IBloqueo[] = [
  { id: 1, anio: 2026, mes: 12, unidadId: null, unidad: "Todas", bloqueado: false, usuario: "", fecha: null },
  ...UNIDADES.slice(0, 3).map((u, i) => ({ id: 2 + i, anio: 2026, mes: 11, unidadId: i + 1, unidad: u, bloqueado: true, usuario: "demo", fecha: "2026-12-02T10:15:00" })),
  { id: 5, anio: 2026, mes: 10, unidadId: null, unidad: "Todas", bloqueado: true, usuario: "", fecha: null },
];
