import "server-only";

import { SUPLEMENTARIOS } from "@/server/demo/informes";
import type { ISuplementario } from "./types";

/** Horas extras y recargos del periodo por funcionario. */
export const suplementariosRepository = {
  async list(): Promise<ISuplementario[]> {
    return SUPLEMENTARIOS;
  },
};
