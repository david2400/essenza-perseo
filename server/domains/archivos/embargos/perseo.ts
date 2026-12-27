import "server-only";

import { perseoArchivo } from "@/server/lib/server-fetch";
import type { IPlanoEmbargos } from "./types";

/** Plano de embargos del Banco Agrario: GET `/payroll/outputs/bank/garnishments/{year}/{month}/file` (getDatosEmbargo). */
export const embargoPlanoPerseo = {
  async plano(anio: number, mes: number): Promise<IPlanoEmbargos> {
    const { nombre, base64 } = await perseoArchivo(`/payroll/outputs/bank/garnishments/${anio}/${mes}/file`);
    const contenido = Buffer.from(base64, "base64").toString("utf-8");
    // La primera línea es la cabecera con el total de registros; el resto, un embargo por línea.
    const registros = Math.max(contenido.split(/\r?\n/).filter((l) => l.trim()).length - 1, 0);
    return { nombre, base64, contenido, registros };
  },
};
