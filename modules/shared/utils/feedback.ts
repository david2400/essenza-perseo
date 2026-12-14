/** @format */

import { notificar } from "@/components/perseo/interactivos";
import type { ActionResult } from "@/server/lib/types/action.type";

/**
 * Ejecuta una server action y notifica el resultado. Devuelve los datos o `null` si falló
 * (el mensaje de error de perseo_java se muestra tal cual).
 */
export async function ejecutarAccion<T>(accion: () => Promise<ActionResult<T>>, exito?: string): Promise<T | null> {
  try {
    const r = await accion();
    if (!r.success) {
      notificar(r.error, "error");
      return null;
    }
    if (exito) notificar(exito);
    return r.data;
  } catch {
    notificar("No fue posible completar la operación. Intente de nuevo.", "error");
    return null;
  }
}
