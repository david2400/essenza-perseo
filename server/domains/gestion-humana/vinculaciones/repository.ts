import "server-only";

import { VINCULACIONES } from "@/server/demo/gestion-humana";
import type { IVinculacion } from "./types";

/** Formato de vinculación de personal (Vinculacion del PHP). */
let vinculaciones: IVinculacion[] = [...VINCULACIONES];

export const vinculacionRepository = {
  async list(): Promise<IVinculacion[]> {
    return vinculaciones;
  },
  async crear(v: Omit<IVinculacion, "id" | "estado">): Promise<IVinculacion> {
    const nuevo: IVinculacion = { ...v, id: Math.max(...vinculaciones.map((x) => x.id)) + 1, estado: "Solicitada" };
    vinculaciones = [nuevo, ...vinculaciones];
    return nuevo;
  },
};
