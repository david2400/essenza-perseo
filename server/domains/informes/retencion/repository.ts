import "server-only";

import { certificado220 } from "@/server/demo/informes";
import { ServerApiError } from "@/server/lib/types";
import type { ICertificado220 } from "./types";

/** Certificado de ingresos y retenciones (formulario 220) por empleado y año gravable. */
export const certificadoRepository = {
  async obtener(empleadoId: number, anio: number): Promise<ICertificado220> {
    const c = certificado220(empleadoId, anio);
    if (!c) throw new ServerApiError({ message: "El empleado no existe.", status: 404 });
    return c;
  },
};
