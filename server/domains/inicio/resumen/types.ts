/** @format */

import type { IPeriodo } from "@/server/domains/nomina/types";

export interface IResumenInicio {
  activos: number;
  ingresosMes: number;
  retirosMes: number;
  contratosPorVencer: number;
  documentosExtranjeros: number;
  /** null si aún no se ha creado ningún periodo. */
  periodo: IPeriodo | null;
  pendientes: { texto: string; cantidad: number; href: string }[];
  costoMensual: { mes: number; devengado: number }[];
}
