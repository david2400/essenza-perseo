/** @format */

/** Aritmética de fechas ISO en UTC (sin desfase por zona horaria). */
export function sumarDias(iso: string, dias: number) {
  const [a, m, d] = iso.split("-").map(Number) as [number, number, number];
  const f = new Date(Date.UTC(a, m - 1, d + dias));
  return f.toISOString().slice(0, 10);
}
