/** @format */

import "server-only";
import type { IFechaCierre, IParametroNomina, IParametrosAnio } from "@/server/domains/configuracion/types";

const base = (smlv: number, aux: number, jornada: number): IParametroNomina[] => [
  { id: "smlv", grupo: "Salarios", nombre: "Salario mínimo (SMLV)", valor: smlv, unidad: "$" },
  { id: "auxTransporte", grupo: "Salarios", nombre: "Subsidio de transporte", valor: aux, unidad: "$" },
  { id: "baseTransporte", grupo: "Salarios", nombre: "Base para subsidio de transporte (SMLV)", valor: 2, unidad: "días" },
  { id: "salarioPasantia", grupo: "Salarios", nombre: "Apoyo de sostenimiento pasantía", valor: Math.round(smlv * 0.75), unidad: "$" },
  { id: "salarioIntegral", grupo: "Salarios", nombre: "Salario integral mínimo", valor: smlv * 13, unidad: "$" },
  { id: "epsEmpleado", grupo: "Seguridad social", nombre: "% EPS empleado", valor: 4, unidad: "%" },
  { id: "epsEmpresa", grupo: "Seguridad social", nombre: "% EPS empresa", valor: 8.5, unidad: "%" },
  { id: "afpEmpleado", grupo: "Seguridad social", nombre: "% AFP empleado", valor: 4, unidad: "%" },
  { id: "afpEmpresa", grupo: "Seguridad social", nombre: "% AFP empresa", valor: 12, unidad: "%" },
  { id: "fsp", grupo: "Seguridad social", nombre: "% Fondo de solidaridad (≥ 4 SMLV)", valor: 1, unidad: "%" },
  { id: "caja", grupo: "Parafiscales", nombre: "% Caja de compensación", valor: 4, unidad: "%" },
  { id: "sena", grupo: "Parafiscales", nombre: "% SENA", valor: 2, unidad: "%" },
  { id: "icbf", grupo: "Parafiscales", nombre: "% ICBF", valor: 3, unidad: "%" },
  { id: "jornada", grupo: "Jornada y recargos", nombre: "Jornada máxima semanal", valor: jornada, unidad: "horas" },
  { id: "recargoNocturno", grupo: "Jornada y recargos", nombre: "% Recargo nocturno", valor: 35, unidad: "%" },
  { id: "hed", grupo: "Jornada y recargos", nombre: "% Hora extra diurna", valor: 25, unidad: "%" },
  { id: "hen", grupo: "Jornada y recargos", nombre: "% Hora extra nocturna", valor: 75, unidad: "%" },
  { id: "dominical", grupo: "Jornada y recargos", nombre: "% Recargo dominical y festivo", valor: jornada <= 42 ? 90 : 80, unidad: "%" },
  { id: "interesesCesantias", grupo: "Prestaciones", nombre: "% Intereses sobre cesantías", valor: 12, unidad: "%" },
  { id: "diasVacaciones", grupo: "Prestaciones", nombre: "Días hábiles de vacaciones por año", valor: 15, unidad: "días" },
];

export const PARAMETROS_NOMINA: IParametrosAnio[] = [
  { anio: 2026, vigente: true, parametros: base(1_423_500, 200_000, 44) },
  { anio: 2025, vigente: false, parametros: base(1_423_500, 200_000, 46) },
  { anio: 2024, vigente: false, parametros: base(1_300_000, 162_000, 47) },
];

const pad = (n: number) => String(n).padStart(2, "0");
const ultimo = (a: number, m: number) => new Date(Date.UTC(a, m, 0)).getUTCDate();
export const fechasDe = (anio: number, cerradasHasta: number): IFechaCierre[] =>
  Array.from({ length: 12 }, (_, i) => i + 1).flatMap((m) =>
    ([1, 2] as const).map((q) => ({
      anio,
      mes: m,
      quincena: q,
      inicioCorte: q === 1 ? `${anio}-${pad(m)}-01` : `${anio}-${pad(m)}-16`,
      finCorte: q === 1 ? `${anio}-${pad(m)}-15` : `${anio}-${pad(m)}-${pad(ultimo(anio, m))}`,
      estado: m * 2 + q - 2 <= cerradasHasta ? "Cerrado" : "Abierto",
    })),
  );
