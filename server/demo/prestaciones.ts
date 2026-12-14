/** @format */

import "server-only";
import { ACTIVOS, azar, elegir, entre, redondear } from "./base";
import type { IAnticipo, ICesantia, IEstadoVacaciones, IPeriodoVacaciones, IPrima, IQuinquenio, IVacacionProgramada } from "@/server/domains/prestaciones/types";

const pad = (n: number) => String(n).padStart(2, "0");
const AUX = 200_000;
const SMLV = 1_423_500;
const mayor = (a: string, b: string) => (a > b ? a : b);
const dias360 = (d: string, h: string) => {
  const [a1, m1, d1] = d.split("-").map(Number) as [number, number, number];
  const [a2, m2, d2] = h.split("-").map(Number) as [number, number, number];
  return Math.max(0, (a2 - a1) * 360 + (m2 - m1) * 30 + (Math.min(d2, 30) - Math.min(d1, 30)) + 1);
};
const elegibles = ACTIVOS.filter((e) => e.tipoEmpleado !== "Aprendiz" && e.tipoEmpleado !== "Externo");

export const CESANTIAS: ICesantia[] = elegibles.map((e, i) => {
  const desde = mayor(e.fechaIngreso, "2026-01-01");
  const dias = dias360(desde, "2026-12-31");
  const base = e.salario + (e.salario <= SMLV * 2 ? AUX : 0);
  const cesantias = Math.round((base * dias) / 360);
  return { empleadoId: e.id, cedula: e.cedula, nombre: e.nombre, unidad: e.unidad, inicioContrato: e.fechaIngreso, desde, hasta: "2026-12-31", dias, salarioBase: base, cesantias, intereses: Math.round((cesantias * dias * 0.12) / 360), anticipos: i % 9 === 0 ? redondear(cesantias * 0.3, 1000) : 0, fondo: e.cesantias };
});

export const ANTICIPOS: IAnticipo[] = (() => {
  const r = azar(3030);
  return elegibles.slice(0, 14).map((e, i) => ({
    id: 700 + i,
    empleadoId: e.id,
    cedula: e.cedula,
    nombre: e.nombre,
    fechaSolicitud: `2026-${pad(entre(r, 2, 11))}-${pad(entre(r, 1, 28))}`,
    fechaPago: `2026-${pad(entre(r, 3, 12))}-${pad(entre(r, 1, 28))}`,
    motivo: elegir(r, ["Vivienda", "Educación", "Vivienda", "Educación superior de hijos"]),
    valor: redondear(entre(r, 800_000, 4_500_000), 10_000),
    intereses: 0,
    estado: elegir(r, ["Pagado", "Pagado", "Aprobado", "Solicitado"] as const),
  }));
})();

export const PRIMAS: IPrima[] = elegibles.map((e) => {
  const base = e.salario + (e.salario <= SMLV * 2 ? AUX : 0);
  const desde = mayor(e.fechaIngreso, "2026-07-01");
  const dias = dias360(desde, "2026-12-31");
  const meses = Array.from({ length: 6 }, (_, k) => (`2026-${pad(7 + k)}-28` >= desde ? base : 0));
  const prima = Math.round((base * dias) / 360);
  return { empleadoId: e.id, cedula: e.cedula, nombre: e.nombre, unidad: e.unidad, dias, salarioBase: base, meses, total: meses.reduce((s, m) => s + m, 0), prima, extralegal: e.unidad === "Salud" ? Math.round(prima * 0.5) : 0 };
});

export const QUINQUENIOS: IQuinquenio[] = elegibles
  .map((e) => ({ e, anios: 2026 - Number(e.fechaIngreso.slice(0, 4)) }))
  .filter(({ anios }) => anios > 0 && anios % 5 === 0)
  .map(({ e, anios }, i) => ({ id: i + 1, empleadoId: e.id, cedula: e.cedula, nombre: e.nombre, fechaIngreso: e.fechaIngreso, anios, fechaCumple: `2026${e.fechaIngreso.slice(4)}`, valor: Math.round((e.salario / 30) * (anios >= 20 ? 30 : anios >= 10 ? 20 : 15)), estado: `2026${e.fechaIngreso.slice(4)}` <= "2026-12-14" ? "Pagado" : "Pendiente" }));

export const ESTADO_VACACIONES: IEstadoVacaciones[] = elegibles.map((e, i) => {
  const dias = dias360(e.fechaIngreso, "2026-12-14");
  const causados = Math.floor(dias / 360);
  const pendientes = Math.min(causados, i % 5 === 0 ? 3 : i % 3 === 0 ? 2 : i % 2 ? 1 : 0);
  const anioIni = Number(e.fechaIngreso.slice(0, 4)) + causados - pendientes;
  return {
    empleadoId: e.id,
    cedula: e.cedula,
    nombre: e.nombre,
    unidad: e.unidad,
    area: e.area,
    cargo: e.cargo,
    inicioContrato: e.fechaIngreso,
    inicioPeriodo: `${anioIni}${e.fechaIngreso.slice(4)}`,
    finPeriodo: `${anioIni + 1}${e.fechaIngreso.slice(4)}`,
    periodosPendientes: pendientes,
    diasPendientes: pendientes * 15,
  };
});

export const VACACIONES_PROGRAMADAS: IVacacionProgramada[] = ESTADO_VACACIONES.filter((v) => v.periodosPendientes > 0)
  .slice(0, 16)
  .map((v, i) => ({ id: 800 + i, empleadoId: v.empleadoId, cedula: v.cedula, nombre: v.nombre, desde: `2026-12-${pad(16 + (i % 6))}`, hasta: `2027-01-${pad(5 + (i % 6))}`, diasHabiles: 15, diasDinero: i % 4 === 0 ? 5 : 0, estado: i % 5 === 4 ? "Asentada" : "Programada" }));

/** Historial de periodos de vacaciones de un empleado (para el informe por funcionario). */
export function historialVacaciones(empleadoId: number): IPeriodoVacaciones[] {
  const e = ACTIVOS.find((x) => x.id === empleadoId);
  const v = ESTADO_VACACIONES.find((x) => x.empleadoId === empleadoId);
  if (!e || !v) return [];
  const r = azar(empleadoId);
  const ini = Number(e.fechaIngreso.slice(0, 4));
  const md = e.fechaIngreso.slice(4);
  const total = Math.floor(dias360(e.fechaIngreso, "2026-12-14") / 360);
  return Array.from({ length: total }, (_, k): IPeriodoVacaciones => {
    const pendiente = k >= total - v.periodosPendientes;
    const anio = ini + k + 1;
    const dinero = !pendiente && r() < 0.2 ? 5 : 0;
    return {
      inicio: `${ini + k}${md}`,
      fin: `${anio}${md}`,
      disfruteDesde: pendiente ? null : `${anio}-${pad(entre(r, 1, 12))}-${pad(entre(r, 1, 10))}`,
      disfruteHasta: pendiente ? null : `${anio}-${pad(entre(r, 1, 12))}-${pad(entre(r, 15, 28))}`,
      diasDisfrutados: pendiente ? 0 : 15 - dinero,
      diasDinero: dinero,
      estado: pendiente ? "Pendiente" : dinero ? "Pagado" : k === 1 && r() < 0.5 ? "Reintegrado" : "Disfrutado",
    };
  }).reverse();
}
