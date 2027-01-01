/** @format */

import { notFound } from "next/navigation";

/** Cualquier dirección que no exista muestra app/[locale]/not-found.tsx; sin esta ruta, Next usa su página en inglés. */
export default function RutaInexistente() {
  notFound();
}
