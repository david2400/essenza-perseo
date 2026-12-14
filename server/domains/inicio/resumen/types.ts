/** @format */

import type { IPeriodo } from "@/server/domains/nomina/types";

export interface IResumenInicio {
  activos: number;
  ingresosMes: number;
  retirosMes: number;
  contratosPorVencer: number;
  documentosExtranjeros: number;
  periodo: IPeriodo;
  pendientes: { texto: string; cantidad: number; href: string }[];
  costoMensual: { mes: number; devengado: number }[];
}
