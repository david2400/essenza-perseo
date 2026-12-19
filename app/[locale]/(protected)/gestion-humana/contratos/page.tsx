/** @format */

import type { Metadata } from "next";
import { modoDemo } from "@/server/lib/fuente-datos";
import { unstable_rethrow } from "next/navigation";
import { ErrorCarga } from "@/modules/shared";
import { getContratos, type IContrato } from "@/server/domains/gestion-humana/contratos";
import { getCatalogos, type ICatalogos } from "@/server/domains/catalogos";
import { ContratosManager } from "@/modules/gestion-humana/contratos";

export const metadata: Metadata = { title: "Contratos" };

export default async function ContratosPage() {
  let contratos: IContrato[];
  let catalogos: ICatalogos;
  try {
    [contratos, catalogos] = await Promise.all([getContratos(), getCatalogos()]);
  } catch (e) {
    unstable_rethrow(e);
    return <ErrorCarga recurso="los contratos" detalle={(e as Error).message} />;
  }
  return <ContratosManager demo={modoDemo()} initialData={contratos} catalogos={catalogos} />;
}
