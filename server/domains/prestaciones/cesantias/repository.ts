import "server-only";

import { modoDemo } from "@/server/lib/fuente-datos";
import { perseoFetch } from "@/server/lib/server-fetch";
import { CESANTIAS } from "@/server/demo/prestaciones";
import type { ICesantia } from "./types";

/** Generación de cesantías e intereses del año (Cesantias del PHP). */
let generadas = false;

export const cesantiaRepository = {
  async list(): Promise<ICesantia[]> {
    return CESANTIAS;
  },
  async generar(anio: number): Promise<{ anio: number; funcionarios: number }> {
    if (!modoDemo()) {
      // SocialBenefitsController: generación de cesantías (clase C) del año para todos los empleados.
      const r = await perseoFetch.post<{ processed: number }>("/payroll/social-benefits/generate", { type: "C", year: anio });
      return { anio, funcionarios: r.processed };
    }
    generadas = true;
    return { anio, funcionarios: generadas ? CESANTIAS.length : 0 };
  },
};
