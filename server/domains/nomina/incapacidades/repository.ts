import "server-only";

import { INCAPACIDADES } from "@/server/demo/nomina";
import type { IIncapacidad } from "./types";

/** Cartera de incapacidades (IC) por cobrar a EPS/ARL. */
export const incapacidadRepository = {
  async list(): Promise<IIncapacidad[]> {
    return INCAPACIDADES;
  },
};
