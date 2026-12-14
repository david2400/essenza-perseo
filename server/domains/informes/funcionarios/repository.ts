import "server-only";

import { ESTADISTICA_FUNCIONARIOS } from "@/server/demo/informes";
import type { IEstadisticaFuncionarios } from "./types";

/** Estadística de funcionarios (formato 005A). */
export const estadisticaFuncionariosRepository = {
  async obtener(): Promise<IEstadisticaFuncionarios> {
    return ESTADISTICA_FUNCIONARIOS;
  },
};
