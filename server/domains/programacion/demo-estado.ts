import "server-only";

import { PROGRAMADOS, turnosDemo } from "@/server/demo/programacion";
import type { IEmpleadoTurnos } from "./types";

/**
 * Estado en memoria compartido por horario, visto bueno y ejecución en modo demo: quién tiene
 * VoBo y VoBo final por mes ("AAAA-MM" -> ids de empleado).
 */
export const voBoDemo = new Map<string, Set<number>>();
export const voBoFinalDemo = new Map<string, Set<number>>();
export const claveMes = (anio: number, mes: number) => `${anio}-${String(mes).padStart(2, "0")}`;

export function empleadosDemo(anio: number, mes: number): IEmpleadoTurnos[] {
  const vobo = voBoDemo.get(claveMes(anio, mes)) ?? new Set<number>();
  const final = voBoFinalDemo.get(claveMes(anio, mes)) ?? new Set<number>();
  return PROGRAMADOS.map((p, i) => ({
    empleadoId: p.empleado.id,
    cedula: p.empleado.cedula,
    nombre: p.empleado.nombre,
    externo: p.externo,
    unidadId: p.unidadId,
    cargoId: null,
    areaId: null,
    programadorId: p.programadorId,
    bloqueado: false,
    turnos: turnosDemo(i, anio, mes, vobo).map((t) => (final.has(p.empleado.id) && t.estado !== "C" ? { ...t, voBoFinal: "demo", fechaVoBoFinal: t.fechaVoBo } : t)),
  }));
}
