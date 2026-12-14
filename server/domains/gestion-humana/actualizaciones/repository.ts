import "server-only";

import { ACTUALIZACIONES } from "@/server/demo/gestion-humana";
import { ServerApiError } from "@/server/lib/types";
import type { IActualizacion } from "./types";

/**
 * Actualización de datos solicitada por el empleado (actualizacionEmpleados del PHP). Al aprobar
 * se marca EstadoActualizacion = 'T' y se actualiza la hoja de vida.
 */
let solicitudes: IActualizacion[] = [...ACTUALIZACIONES];

export const actualizacionRepository = {
  async list(): Promise<IActualizacion[]> {
    return solicitudes;
  },
  async resolver(id: number, aprobar: boolean): Promise<IActualizacion> {
    const s = solicitudes.find((x) => x.id === id);
    if (!s) throw new ServerApiError({ message: "La solicitud no existe.", status: 404 });
    if (s.estado !== "Pendiente") throw new ServerApiError({ message: "La solicitud ya fue resuelta.", status: 409 });
    const nuevo: IActualizacion = { ...s, estado: aprobar ? "Aprobado" : "Rechazado" };
    solicitudes = solicitudes.map((x) => (x.id === id ? nuevo : x));
    return nuevo;
  },
};
