/** @format */

import { notificar } from "@/components/perseo/interactivos";
import type { ActionResult } from "@/server/lib/types/action.type";

/** Avisa qué campos obligatorios faltan y devuelve el error de cada uno para marcarlo; `null` si no falta ninguno. */
export function camposFaltantes<K extends string>(campos: Record<K, [etiqueta: string, completo: boolean]>): Partial<Record<K, string>> | null {
  const faltan = (Object.entries(campos) as [K, [string, boolean]][]).filter(([, [, completo]]) => !completo);
  if (!faltan.length) return null;
  notificar(`Falta completar: ${faltan.map(([, [etiqueta]]) => etiqueta).join(", ")}.`, "error");
  return Object.fromEntries(faltan.map(([k]) => [k, "Campo obligatorio."])) as Partial<Record<K, string>>;
}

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
