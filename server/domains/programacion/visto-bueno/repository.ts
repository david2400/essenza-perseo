import "server-only";

import { TOTALES_VOBO } from "@/server/demo/programacion";
import type { ITotalVoBo } from "./types";

/** Totalizado de horas programadas y visto bueno final. */
let totales: ITotalVoBo[] = [...TOTALES_VOBO];

export const voboRepository = {
  async list(): Promise<ITotalVoBo[]> {
    return totales;
  },
  async darVoBo(empleadoIds: number[]): Promise<ITotalVoBo[]> {
    const hoy = new Date().toISOString().slice(0, 10);
    totales = totales.map((t) => (empleadoIds.includes(t.empleadoId) ? { ...t, vobo: true, fechaVoBo: hoy } : t));
    return totales;
  },
};
