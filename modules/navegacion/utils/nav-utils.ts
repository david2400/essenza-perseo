/** @format */

import { NAV_ITEMS, type NavItem, type NavLeaf } from "@/shared/navegacion";

/** Activo si es la ruta exacta o una subruta (salvo "/", que sólo coincide exacta). */
export function isActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

/**
 * Opción del menú que corresponde a la ruta actual. Gana el `href` más largo
 * para que /hoja-de-vida/empleados no se marque también como "Resumen"
 * (/hoja-de-vida).
 */
export function opcionActiva(pathname: string): { grupo: NavItem; opcion: NavLeaf } | null {
  let mejor: { grupo: NavItem; opcion: NavLeaf } | null = null;
  for (const grupo of NAV_ITEMS) {
    for (const opcion of grupo.options ?? []) {
      if (isActive(pathname, opcion.href) && (!mejor || opcion.href.length > mejor.opcion.href.length)) {
        mejor = { grupo, opcion };
      }
    }
  }
  return mejor;
}

/** Nombres legibles de los segmentos que no están en el menú (formularios y detalle). */
const SEGMENTOS: Record<string, string> = {
  nueva: "Nueva",
  nuevo: "Nuevo",
  editar: "Editar",
  versiones: "Versiones",
  estadisticas: "Estadísticas",
  correo: "Correo",
};

export interface Miga {
  label: string;
  href?: string;
}

/** Migas de pan derivadas del menú: Grupo › Opción › (segmentos extra). */
export function migasDe(pathname: string): Miga[] {
  if (pathname === "/") return [{ label: "Inicio" }];
  const activa = opcionActiva(pathname);
  if (!activa) return [{ label: "Inicio", href: "/" }];

  const migas: Miga[] = [{ label: activa.grupo.label }];
  const resto = pathname.slice(activa.opcion.href.length).split("/").filter(Boolean);
  migas.push({ label: activa.opcion.label, href: resto.length ? activa.opcion.href : undefined });

  // Los identificadores (códigos, ids) no aportan como miga: sólo las acciones conocidas.
  const extras = resto.map((s) => SEGMENTOS[s]).filter((s): s is string => Boolean(s));
  extras.forEach((label) => migas.push({ label }));
  // La última miga es la página actual: sin enlace.
  const ultima = migas[migas.length - 1];
  if (ultima) ultima.href = undefined;
  return migas;
}
