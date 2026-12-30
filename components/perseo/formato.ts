/** @format */

/**
 * Formatos de presentación (es-CO). Sólo presentación: no redondean ni recalculan valores
 * de nómina; el cálculo lo hace perseo_java.
 */

const COP = new Intl.NumberFormat("es-CO", {
  style: "currency",
  currency: "COP",
  maximumFractionDigits: 0,
});
const NUM = new Intl.NumberFormat("es-CO", { maximumFractionDigits: 2 });

export const cop = (v: number | null | undefined) => (v == null ? "—" : COP.format(v));
export const num = (v: number | null | undefined) => (v == null ? "—" : NUM.format(v));
export const pct = (v: number | null | undefined, decimales = 2) =>
  v == null ? "—" : `${v.toLocaleString("es-CO", { minimumFractionDigits: decimales, maximumFractionDigits: decimales })}%`;

/** Fecha ISO (yyyy-mm-dd) a dd/mm/aaaa sin pasar por Date, para no correr el día por zona horaria. */
export function fecha(iso: string | null | undefined) {
  if (!iso) return "—";
  const [a, m, d] = iso.slice(0, 10).split("-");
  return a && m && d ? `${d}/${m}/${a}` : iso;
}

/** Hoy (yyyy-mm-dd) en Colombia. `new Date().toISOString()` da la fecha UTC: desde las 7 p. m. ya es el día siguiente. */
export const hoyColombia = () => new Date().toLocaleDateString("en-CA", { timeZone: "America/Bogota" });

/** Fecha y hora (yyyy-mm-ddThh:mm:ss) en Colombia. */
export const ahoraColombia = () => new Date().toLocaleString("sv-SE", { timeZone: "America/Bogota" }).replace(" ", "T");

export const MESES = [
  "Enero",
  "Febrero",
  "Marzo",
  "Abril",
  "Mayo",
  "Junio",
  "Julio",
  "Agosto",
  "Septiembre",
  "Octubre",
  "Noviembre",
  "Diciembre",
] as const;

export const iniciales = (nombre: string) =>
  nombre
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("");

/** Quita tildes y mayúsculas para búsquedas. */
export const normalizar = (t: string) => t.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
