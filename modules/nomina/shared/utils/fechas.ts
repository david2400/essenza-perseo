/** @format */

/** Aritmética de fechas ISO en UTC (sin desfase por zona horaria). */
export function sumarDias(iso: string, dias: number) {
  const [a, m, d] = iso.split("-").map(Number) as [number, number, number];
  const f = new Date(Date.UTC(a, m - 1, d + dias));
  return f.toISOString().slice(0, 10);
}

/**
 * Festivos de Colombia 2026–2027 (Ley 51 de 1983). Referencia visual mientras perseo_java
 * no exponga el calendario de festivos que usa la liquidación.
 */
export const FESTIVOS = new Set([
  "2026-01-01", "2026-01-12", "2026-03-23", "2026-04-02", "2026-04-03", "2026-05-01", "2026-05-18", "2026-06-08", "2026-06-15", "2026-06-29",
  "2026-07-20", "2026-08-07", "2026-08-17", "2026-10-12", "2026-11-02", "2026-11-16", "2026-12-08", "2026-12-25",
  "2027-01-01", "2027-01-11", "2027-03-22", "2027-03-25", "2027-03-26",
]);

const diaSemana = (iso: string) => new Date(`${iso}T00:00:00Z`).getUTCDay();
export const esHabil = (iso: string) => diaSemana(iso) !== 0 && diaSemana(iso) !== 6 && !FESTIVOS.has(iso);

/** Fecha en que terminan `habiles` días hábiles contados desde `desde` (inclusive). */
export function finDiasHabiles(desde: string, habiles: number) {
  if (!desde || habiles <= 0) return "";
  let f = desde;
  let n = esHabil(f) ? 1 : 0;
  while (n < habiles) {
    f = sumarDias(f, 1);
    if (esHabil(f)) n++;
  }
  return f;
}
