import "server-only";

import { SMLV_2026 } from "@/server/demo/base";
import type { ILiquidacionItem, ISimulacion } from "../types";

/**
 * Cálculo de referencia para los datos de ejemplo (Código Sustantivo del Trabajo, año comercial 360).
 * El cálculo oficial lo hace perseo_java; este sólo alimenta las pantallas mientras no exista el endpoint.
 */
export const AUX_TRANSPORTE_2026 = 200_000;

/** Días entre dos fechas ISO en año comercial (30/360), inclusivo. */
export function dias360(desde: string, hasta: string) {
  const [a1, m1, d1] = desde.split("-").map(Number) as [number, number, number];
  const [a2, m2, d2] = hasta.split("-").map(Number) as [number, number, number];
  return Math.max(0, (a2 - a1) * 360 + (m2 - m1) * 30 + (Math.min(d2, 30) - Math.min(d1, 30)) + 1);
}

const mayor = (a: string, b: string) => (a > b ? a : b);

export function liquidar(p: { salario: number; fechaIngreso: string; fechaRetiro: string; tipoContrato: string; justaCausa: boolean; indemnizacion: boolean; salarioVariable?: number; diasVacacionesDisfrutados?: number }) {
  const anio = p.fechaRetiro.slice(0, 4);
  const semestre = Number(p.fechaRetiro.slice(5, 7)) <= 6 ? `${anio}-01-01` : `${anio}-07-01`;
  const aux = p.salario <= SMLV_2026 * 2 ? AUX_TRANSPORTE_2026 : 0;
  const base = p.salario + (p.salarioVariable ?? 0);
  const basePrest = base + aux;
  const diasTotales = dias360(p.fechaIngreso, p.fechaRetiro);
  const diasAnio = dias360(mayor(p.fechaIngreso, `${anio}-01-01`), p.fechaRetiro);
  const diasSem = dias360(mayor(p.fechaIngreso, semestre), p.fechaRetiro);
  const cesantias = Math.round((basePrest * diasAnio) / 360);
  const intereses = Math.round((cesantias * diasAnio * 0.12) / 360);
  const prima = Math.round((basePrest * diasSem) / 360);
  const diasVac = Math.max(0, (diasTotales * 15) / 360 - (p.diasVacacionesDisfrutados ?? Math.floor(diasTotales / 360) * 15));
  const vacaciones = Math.round((base / 30) * diasVac);
  let indemnizacion = 0;
  let diasIndem = 0;
  if (p.indemnizacion && !p.justaCausa && p.tipoContrato === "Término indefinido") {
    const anios = diasTotales / 360;
    diasIndem = base < SMLV_2026 * 10 ? 30 + Math.max(0, anios - 1) * 20 : 20 + Math.max(0, anios - 1) * 15;
    indemnizacion = Math.round((base / 30) * diasIndem);
  }
  const items = {
    cesantias: { concepto: "Cesantías", dias: diasAnio, base: basePrest, valor: cesantias },
    intereses: { concepto: "Intereses sobre cesantías", dias: diasAnio, base: cesantias, valor: intereses },
    prima: { concepto: "Prima de servicios", dias: diasSem, base: basePrest, valor: prima },
    vacaciones: { concepto: "Vacaciones compensadas", dias: Math.round(diasVac * 100) / 100, base, valor: vacaciones },
    indemnizacion: { concepto: "Indemnización Art. 64 CST", dias: Math.round(diasIndem * 100) / 100, base, valor: indemnizacion },
  } satisfies Record<string, ILiquidacionItem>;
  const simulacion: ISimulacion = { cesantias, intereses, prima, vacaciones, indemnizacion, total: cesantias + intereses + prima + vacaciones + indemnizacion, dias: diasTotales };
  return { items, simulacion };
}
