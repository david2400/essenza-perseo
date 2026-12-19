/** @format */

import type { Metadata } from "next";
import { modoDemo } from "@/server/lib/fuente-datos";
import { unstable_rethrow } from "next/navigation";
import { ErrorCarga } from "@/modules/shared";
import { getAspirantes, type IAspirante } from "@/server/domains/gestion-humana/aspirantes";
import { getCatalogos, type ICatalogos } from "@/server/domains/catalogos";
import { AspirantesManager } from "@/modules/gestion-humana/aspirantes";

export const metadata: Metadata = { title: "Aspirantes" };

export default async function AspirantesPage() {
  let aspirantes: IAspirante[];
  let catalogos: ICatalogos;
  try {
    [aspirantes, catalogos] = await Promise.all([getAspirantes(), getCatalogos()]);
  } catch (e) {
    unstable_rethrow(e);
    return <ErrorCarga recurso="los aspirantes" detalle={(e as Error).message} />;
  }
  return <AspirantesManager demo={modoDemo()} initialData={aspirantes} catalogos={catalogos} />;
}
