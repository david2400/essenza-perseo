/** @format */

import type { Metadata } from "next";
import { modoDemo } from "@/server/lib/fuente-datos";
import { unstable_rethrow } from "next/navigation";
import { ErrorCarga } from "@/modules/shared";
import { getInhabilidades, type IInhabilidad } from "@/server/domains/gestion-humana/inhabilidades";
import { InhabilidadesManager } from "@/modules/gestion-humana/inhabilidades";

export const metadata: Metadata = { title: "Inhabilidades" };

export default async function InhabilidadesPage() {
  const hoy = new Date();
  const anio = hoy.getFullYear();
  const mes = hoy.getMonth() + 1;
  let registros: IInhabilidad[];
  try {
    registros = await getInhabilidades(anio, mes);
  } catch (e) {
    unstable_rethrow(e);
    return <ErrorCarga recurso="las consultas de inhabilidades" detalle={(e as Error).message} />;
  }
  return <InhabilidadesManager demo={modoDemo()} initialData={registros} anio={anio} mes={mes} />;
}
