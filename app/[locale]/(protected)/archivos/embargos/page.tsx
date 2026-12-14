/** @format */

import type { Metadata } from "next";
import { unstable_rethrow } from "next/navigation";
import { ErrorCarga } from "@/modules/shared";
import { getEmbargosPlano, type IEmbargoPlano } from "@/server/domains/archivos/embargos";
import { EmbargosPlanoManager } from "@/modules/archivos/embargos";

export const metadata: Metadata = { title: "Plano de embargos" };

export default async function EmbargosPlanoPage() {
  let embargos: IEmbargoPlano[];
  try {
    embargos = await getEmbargosPlano();
  } catch (e) {
    unstable_rethrow(e);
    return <ErrorCarga recurso="los embargos" detalle={(e as Error).message} />;
  }
  return <EmbargosPlanoManager initialData={embargos} />;
}
