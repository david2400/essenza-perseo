/** @format */

import type { Metadata } from "next";
import { modoDemo } from "@/server/lib/fuente-datos";
import { unstable_rethrow } from "next/navigation";
import { ErrorCarga } from "@/modules/shared";
import { getCatalogos, type ICatalogos } from "@/server/domains/catalogos";
import { FormAspirante } from "@/modules/gestion-humana/aspirantes";

export const metadata: Metadata = { title: "Registrar aspirante" };

export default async function NuevoAspirantePage() {
  let catalogos: ICatalogos;
  try {
    catalogos = await getCatalogos();
  } catch (e) {
    unstable_rethrow(e);
    return <ErrorCarga recurso="los catálogos" detalle={(e as Error).message} />;
  }
  return <FormAspirante demo={modoDemo()} catalogos={catalogos} />;
}
