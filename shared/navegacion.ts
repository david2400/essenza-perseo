/** @format */

import type { IconType } from "react-icons";
import { BiHome } from "react-icons/bi";

/**
 * Menu principal de essenza-perseo: una sola definicion para la barra de navegacion y la pagina de
 * inicio. Los `href` NO llevan prefijo de idioma (el `Link` de next-intl lo agrega).
 * Mas adelante se puede reemplazar por el menu que devuelva access_control segun los
 * permisos del usuario (/auth/me/menu).
 */
export type NavLeaf = { label: string; href: string };
export type NavItem = {
  label: string;
  icon: IconType;
  /** Frase corta para la tarjeta de la pagina de inicio. */
  descripcion?: string;
  href?: string;
  options?: NavLeaf[];
};

export const NAV_ITEMS: NavItem[] = [
  {
    label: "Inicio",
    href: "/",
    icon: BiHome,
  },
  // Los modulos de PERSEO se agregan aqui a medida que se migren, p. ej.:
  // {
  //   label: "Hoja de vida",
  //   icon: BiIdCard,
  //   descripcion: "Datos personales, contratos y afiliaciones del empleado.",
  //   options: [{ label: "Empleados", href: "/hoja-de-vida/empleados" }],
  // },
];
