/** @format */

import type { Metadata } from "next";
import { modoDemo } from "@/server/lib/fuente-datos";
import { unstable_rethrow } from "next/navigation";
import { ErrorCarga } from "@/modules/shared";
import { getCatalogos, type ICatalogos } from "@/server/domains/catalogos";
import { FormEmpleado } from "@/modules/gestion-humana/empleados";

export const metadata: Metadata = { title: "Nuevo empleado" };

export default async function NuevoEmpleadoPage() {
  let catalogos: ICatalogos;
  try {
    catalogos = await getCatalogos();
  } catch (e) {
    unstable_rethrow(e);
    return <ErrorCarga recurso="los catálogos" detalle={(e as Error).message} />;
  }
  return <FormEmpleado demo={modoDemo()} catalogos={catalogos} />;
}
