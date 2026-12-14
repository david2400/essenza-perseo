import "server-only";

import { INFORME_INCAPACIDADES } from "@/server/demo/informes";
import type { IInformeIncapacidades } from "./types";

/** Indicadores de incapacidades del año. */
export const informeIncapacidadesRepository = {
  async obtener(): Promise<IInformeIncapacidades> {
    return INFORME_INCAPACIDADES;
  },
};
