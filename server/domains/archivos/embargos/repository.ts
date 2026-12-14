import "server-only";

import { EMBARGOS_PLANO } from "@/server/demo/obligaciones";
import type { IEmbargoPlano } from "./types";

/** Descuentos por embargo del periodo para el plano del Banco Agrario. */
export const embargoPlanoRepository = {
  async list(): Promise<IEmbargoPlano[]> {
    return EMBARGOS_PLANO;
  },
};
