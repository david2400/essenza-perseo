/** @format */

import type { Metadata } from "next";
import { unstable_rethrow } from "next/navigation";
import { ErrorCarga } from "@/modules/shared";
import { getCatalogos, type ICatalogos } from "@/server/domains/catalogos";
import { RetroactivoManager } from "@/modules/nomina/retroactivo";

export const metadata: Metadata = { title: "Ajuste y retroactivo" };

export default async function RetroactivoPage() {
  let catalogos: ICatalogos;
  try {
    catalogos = await getCatalogos();
  } catch (e) {
    unstable_rethrow(e);
    return <ErrorCarga recurso="los catálogos" detalle={(e as Error).message} />;
  }
  return <RetroactivoManager catalogos={catalogos} />;
}
