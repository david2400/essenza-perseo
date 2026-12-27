import "server-only";

import { suplementariosDemo } from "@/server/demo/informes";
import { modoDemo } from "@/server/lib/fuente-datos";
import { ServerApiError } from "@/server/lib/types";
import { suplementariosPerseo } from "./perseo";
import type { ISuplementarios } from "./types";

/** Horas extras y recargos del mes por funcionario. El PHP solo filtra por año y mes. */
export const suplementariosRepository = {
  async obtener(anio: number, mes: number): Promise<ISuplementarios> {
    if (!Number.isInteger(anio) || !Number.isInteger(mes) || mes < 1 || mes > 12) throw new ServerApiError({ message: "Seleccione el año y el mes.", status: 400 });
    return modoDemo() ? suplementariosDemo(anio, mes) : suplementariosPerseo.obtener(anio, mes);
  },
};
