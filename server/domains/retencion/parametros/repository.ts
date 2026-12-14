import "server-only";

import { PARAMETROS_RETENCION, RANGOS_RETENCION } from "@/server/demo/obligaciones";
import { ServerApiError } from "@/server/lib/types";
import type { IParametrosRetencion, IRangoRetencion } from "./types";

/** Parámetros de retención en la fuente por año y tabla del Art. 383 E.T. */
let parametros: IParametrosRetencion[] = [...PARAMETROS_RETENCION];

export const parametroRetencionRepository = {
  async list(): Promise<IParametrosRetencion[]> {
    return parametros;
  },
  async rangos(): Promise<IRangoRetencion[]> {
    return RANGOS_RETENCION;
  },
  async guardar(p: IParametrosRetencion): Promise<IParametrosRetencion> {
    if (!(p.uvt > 0)) throw new ServerApiError({ message: "El valor de la UVT es obligatorio.", status: 400 });
    parametros = parametros.some((x) => x.anio === p.anio) ? parametros.map((x) => (x.anio === p.anio ? p : x)) : [p, ...parametros];
    return p;
  },
};
