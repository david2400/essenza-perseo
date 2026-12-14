import "server-only";

import { NOMINA_AREAS } from "@/server/demo/informes";
import type { IFilaNominaArea } from "./types";

/** Nómina acumulada por área, concepto y mes del año. */
export const reporteNominaRepository = {
  async list(anio: number): Promise<IFilaNominaArea[]> {
    return anio === 2026 ? NOMINA_AREAS : [];
  },
};
