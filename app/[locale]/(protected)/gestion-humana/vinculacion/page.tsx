/** @format */

import type { Metadata } from "next";
import { unstable_rethrow } from "next/navigation";
import { ErrorCarga } from "@/modules/shared";
import { getVinculaciones, type IVinculacion } from "@/server/domains/gestion-humana/vinculaciones";
import { getCatalogos, type ICatalogos } from "@/server/domains/catalogos";
import { VinculacionManager } from "@/modules/gestion-humana/vinculacion";

export const metadata: Metadata = { title: "Vinculación de personal" };

export default async function VinculacionPage() {
  let vinculaciones: IVinculacion[];
  let catalogos: ICatalogos;
  try {
    [vinculaciones, catalogos] = await Promise.all([getVinculaciones(), getCatalogos()]);
  } catch (e) {
    unstable_rethrow(e);
    return <ErrorCarga recurso="las solicitudes de vinculación" detalle={(e as Error).message} />;
  }
  return <VinculacionManager initialData={vinculaciones} catalogos={catalogos} />;
}
