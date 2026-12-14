import "server-only";

import { EJECUCION } from "@/server/demo/programacion";
import type { IEjecucion } from "./types";

/** Programación vs ejecución por área y tipo de hora. */
export const ejecucionRepository = {
  async list(): Promise<IEjecucion[]> {
    return EJECUCION;
  },
};
