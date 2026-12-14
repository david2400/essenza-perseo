import "server-only";

import { REPORTE_NOVEDADES } from "@/server/demo/informes";
import type { IFilaReporteNovedad } from "./types";

/** Novedades del periodo con su área y centro para el reporte de novedades. */
export const reporteNovedadesRepository = {
  async list(): Promise<IFilaReporteNovedad[]> {
    return REPORTE_NOVEDADES.filter((n) => n.estado !== "Anulada");
  },
};
