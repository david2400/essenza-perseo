import "server-only";

import { modoDemo } from "@/server/lib/fuente-datos";
import { perseoFetch } from "@/server/lib/server-fetch";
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
    if (!modoDemo()) {
      // SocialBenefitsController: generación de prima (clase P) del semestre para todos los empleados.
      const r = await perseoFetch.post<{ processed: number }>("/payroll/social-benefits/generate", { type: "P", year: anio, semester: semestre });
      return { anio, semestre, funcionarios: r.processed };
    }
    return { anio, semestre, funcionarios: PRIMAS.length };
  },
};
