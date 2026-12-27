import type { ITablaReporte } from "@/server/domains/informes/reportes/types";

export const hoy = new Date();
export const ANIOS = Array.from({ length: 6 }, (_, i) => String(hoy.getFullYear() - i));
export const n = (v: unknown) => Number(v ?? 0) || 0;

/** Agrupa las filas de una tabla de reporte por una columna sumando las columnas numéricas indicadas. */
export function agrupar(t: ITablaReporte, por: string, etiqueta: string, sumas: string[]) {
  const m = new Map<string, Record<string, unknown>>();
  for (const f of t.filas) {
    const k = String(f[por] ?? "");
    const g = m.get(k) ?? { clave: k, texto: String(f[etiqueta] ?? k), ...Object.fromEntries(sumas.map((s) => [s, 0])) };
    for (const s of sumas) g[s] = n(g[s]) + n(f[s]);
    m.set(k, g);
  }
  return [...m.values()];
}

/** Opciones distintas (valor/texto) de dos columnas de la tabla, para filtros que dependen del resultado. */
export function distintos(t: ITablaReporte | null, valor: string, texto: string) {
  const m = new Map<string, string>();
  for (const f of t?.filas ?? []) if (f[valor] !== undefined && f[valor] !== null) m.set(String(f[valor]), `${String(f[texto] ?? "")} (${String(f[valor])})`);
  return [...m].map(([v, x]) => ({ valor: v, texto: x })).sort((a, b) => a.texto.localeCompare(b.texto));
}
