/** @format */

import type { Metadata } from "next";
import { unstable_rethrow } from "next/navigation";
import { ErrorCarga } from "@/modules/shared";
import { getInhabilidades, type IInhabilidad } from "@/server/domains/gestion-humana/inhabilidades";
import { InhabilidadesManager } from "@/modules/gestion-humana/inhabilidades";

export const metadata: Metadata = { title: "Inhabilidades" };

export default async function InhabilidadesPage() {
  let registros: IInhabilidad[];
  try {
    registros = await getInhabilidades();
  } catch (e) {
    unstable_rethrow(e);
    return <ErrorCarga recurso="las consultas de inhabilidades" detalle={(e as Error).message} />;
  }
  return <InhabilidadesManager initialData={registros} />;
}
