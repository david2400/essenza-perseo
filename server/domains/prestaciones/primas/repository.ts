import "server-only";

import { PRIMAS, QUINQUENIOS } from "@/server/demo/prestaciones";
import type { IPrima, IQuinquenio } from "./types";

/** Prima de servicios, prima extralegal y quinquenios. */
export const primaRepository = {
  async list(): Promise<IPrima[]> {
    return PRIMAS;
  },
  async quinquenios(): Promise<IQuinquenio[]> {
    return QUINQUENIOS;
  },
  async generar(anio: number, semestre: number): Promise<{ anio: number; semestre: number; funcionarios: number }> {
    return { anio, semestre, funcionarios: PRIMAS.length };
  },
};
