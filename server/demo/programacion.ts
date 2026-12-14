/** @format */

import "server-only";
import { ACTIVOS, UNIDADES, azar, elegir, entre } from "./base";
import type { CodigoTurno, IBloqueo, IEjecucion, IProgramacionEmpleado, IProgramador, ITotalVoBo } from "@/server/domains/programacion/types";

const PATRON: CodigoTurno[] = ["M", "M", "T", "T", "N", "D", "D"];
export const AREAS_PROGRAMACION = ["Urgencias", "Hospitalización", "UCI", "Cirugía"];

/** Programación de diciembre 2026: rotación M-M-T-T-N-D-D desfasada por empleado. */
export const PROGRAMACION: IProgramacionEmpleado[] = ACTIVOS.slice(0, 48).map((e, i) => ({
  empleadoId: e.id,
  nombre: e.nombre,
  cargo: e.cargo,
  area: AREAS_PROGRAMACION[i % AREAS_PROGRAMACION.length]!,
  dias: Array.from({ length: 31 }, (_, d) => (i % 11 === 3 && d >= 20 && d < 28 ? "V" : i % 13 === 5 && d >= 8 && d < 11 ? "I" : PATRON[(d + i) % PATRON.length]!)),
}));

export const TOTALES_VOBO: ITotalVoBo[] = (() => {
  const r = azar(4545);
  return PROGRAMACION.map((p, i) => {
    const e = ACTIVOS.find((x) => x.id === p.empleadoId)!;
    const v = { hed: entre(r, 0, 12), hen: entre(r, 0, 10), fe: entre(r, 0, 8), hfn: entre(r, 0, 6), hn: entre(r, 8, 36), hefd: entre(r, 0, 6), hefn: entre(r, 0, 4) };
    const vobo = i % 6 !== 0;
    return { empleadoId: e.id, codigo: String(e.id), cedula: e.cedula, nombre: e.nombre, ...v, total: Object.values(v).reduce((s, x) => s + x, 0), vobo, fechaVoBo: vobo ? `2026-12-${String(entre(r, 1, 12)).padStart(2, "0")}` : null };
  });
})();

export const EJECUCION: IEjecucion[] = (() => {
  const r = azar(6060);
  const tipos = ["Ordinarias", "Extra diurna", "Extra nocturna", "Recargo nocturno", "Festiva diurna"];
  return AREAS_PROGRAMACION.flatMap((area) =>
    tipos.map((t) => {
      const programado = t === "Ordinarias" ? entre(r, 1800, 2600) : entre(r, 40, 220);
      const ejecutado = Math.round(programado * (0.88 + r() * 0.2));
      return { area, grupo: t === "Ordinarias" ? "Ordinarias" : "Suplementarias", tipoHora: t, programado, ejecutado, valor: ejecutado * (t === "Ordinarias" ? 12_400 : 17_800) };
    }),
  );
})();

export const BLOQUEOS: IBloqueo[] = ["2026-12", "2026-11", "2026-10"].flatMap((periodo, k) =>
  UNIDADES.slice(0, 4).map((unidad, i) => ({ id: k * 10 + i + 1, periodo, unidad, estado: k === 0 && i % 2 === 0 ? "Abierto" : "Bloqueado", usuario: "mgiraldo", fecha: `${periodo}-25` })),
);

export const PROGRAMADORES: IProgramador[] = (() => {
  const r = azar(8080);
  const jefes = ["Ángela Toro", "Mauricio Henao", "Diana Ospina"];
  return PROGRAMACION.slice(0, 30).map((p) => {
    const e = ACTIVOS.find((x) => x.id === p.empleadoId)!;
    return { empleadoId: e.id, cedula: e.cedula, nombre: e.nombre, cargo: e.cargo, programador: elegir(r, jefes) };
  });
})();
