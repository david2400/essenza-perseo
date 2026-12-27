/** @format */

/** Año y mes actuales en Colombia (UTC-5, sin horario de verano). */
export function mesActual(): { anio: number; mes: number } {
  const d = new Date(Date.now() - 5 * 3600_000);
  return { anio: d.getUTCFullYear(), mes: d.getUTCMonth() + 1 };
}

/** Lee año y mes de la URL; si no son válidos usa el mes actual. */
export function leerPeriodo(anio?: string, mes?: string): { anio: number; mes: number } {
  const a = Number(anio);
  const m = Number(mes);
  const hoy = mesActual();
  return {
    anio: Number.isInteger(a) && a >= 2000 && a <= 2100 ? a : hoy.anio,
    mes: Number.isInteger(m) && m >= 1 && m <= 12 ? m : hoy.mes,
  };
}

export const numeroODefecto = (v?: string) => {
  const n = Number(v);
  return v && Number.isInteger(n) && n > 0 ? n : null;
};
