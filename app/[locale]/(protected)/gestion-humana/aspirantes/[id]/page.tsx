/** @format */

import type { Metadata } from "next";
import { modoDemo } from "@/server/lib/fuente-datos";
import { unstable_rethrow } from "next/navigation";
import { ErrorCarga } from "@/modules/shared";
import { getAspiranteById, type IAspirante } from "@/server/domains/gestion-humana/aspirantes";
import { getCatalogos, type ICatalogos } from "@/server/domains/catalogos";
import { FormAspirante } from "@/modules/gestion-humana/aspirantes";

export const metadata: Metadata = { title: "Aspirante" };

export default async function AspirantePage({ params }: { params: Promise<{ id: string }> }) {
  let aspirante: IAspirante;
  let catalogos: ICatalogos;
  try {
    [aspirante, catalogos] = await Promise.all([getAspiranteById(Number((await params).id)), getCatalogos()]);
  } catch (e) {
    unstable_rethrow(e);
    return <ErrorCarga recurso="el aspirante" detalle={(e as Error).message} />;
  }
  return <FormAspirante demo={modoDemo()} aspirante={aspirante} catalogos={catalogos} />;
}
