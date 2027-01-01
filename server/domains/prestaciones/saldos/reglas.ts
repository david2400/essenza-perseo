import { ServerApiError } from "@/server/lib/types";
import type { IParteSaldo } from "./types";

/** Convierte el rechazo del backend (sin permiso, sin contrato, sin cesantías que liquidar) en un aviso; los demás errores siguen. */
export async function parte<T>(fn: () => Promise<T | null>, vacio: string): Promise<IParteSaldo<T>> {
  try {
    const datos = await fn();
    return { datos, aviso: datos === null ? vacio : "" };
  } catch (e) {
    if (e instanceof ServerApiError && [400, 403, 404, 409, 422].includes(e.status)) return { datos: null, aviso: e.message };
    throw e;
  }
}
