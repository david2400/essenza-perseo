import "server-only";

import { CESANTIAS } from "@/server/demo/prestaciones";
import type { ICesantia } from "./types";

/** Generación de cesantías e intereses del año (Cesantias del PHP). */
let generadas = false;

export const cesantiaRepository = {
  async list(): Promise<ICesantia[]> {
    return CESANTIAS;
  },
  async generar(anio: number): Promise<{ anio: number; funcionarios: number }> {
    generadas = true;
    return { anio, funcionarios: generadas ? CESANTIAS.length : 0 };
  },
};
