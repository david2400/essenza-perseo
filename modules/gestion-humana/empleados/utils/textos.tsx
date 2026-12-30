import { fecha } from "@/components/perseo";

/** Edad en años cumplidos a hoy (hora de Colombia); null si no hay fecha de nacimiento. */
export const edad = (iso: string) => {
  if (!/^\d{4}-\d{2}-\d{2}/.test(iso)) return null;
  const hoy = new Date().toLocaleDateString("en-CA", { timeZone: "America/Bogota" });
  return Number(hoy.slice(0, 4)) - Number(iso.slice(0, 4)) - (iso.slice(5, 10) > hoy.slice(5) ? 1 : 0);
};
export const SIN_DATO = <span className='font-normal text-muted-foreground'>Sin registrar</span>;
export const dato = (v: string | null | undefined) => (v && v.trim() ? v : SIN_DATO);
export const datoFecha = (iso: string) => (iso ? fecha(iso) : SIN_DATO);
export const numero = (v: string) => (/^\d+$/.test(v) ? Number(v).toLocaleString("es-CO") : v);
export const sexoTexto = (s: string) => (s === "F" ? "Femenino" : s === "M" ? "Masculino" : s);
