/** @format */

import type { Metadata } from "next";
import { modoDemo } from "@/server/lib/fuente-datos";
import { unstable_rethrow } from "next/navigation";
import { ErrorCarga } from "@/modules/shared";
import { getPrenomina, type IPrenominaFila } from "@/server/domains/nomina/prenomina";
import { getPeriodoActual, type IPeriodo } from "@/server/domains/nomina/periodos";
import { getCatalogos, type ICatalogos } from "@/server/domains/catalogos";
import { PrenominaManager } from "@/modules/nomina/prenomina";

export const metadata: Metadata = { title: "Prenómina" };

export default async function PrenominaPage() {
  let filas: IPrenominaFila[];
  let periodo: IPeriodo;
  let catalogos: ICatalogos;
  try {
    [filas, periodo, catalogos] = await Promise.all([getPrenomina(), getPeriodoActual(), getCatalogos()]);
  } catch (e) {
    unstable_rethrow(e);
    return <ErrorCarga recurso="la prenómina" detalle={(e as Error).message} />;
  }
  return <PrenominaManager demo={modoDemo()} initialData={filas} periodo={periodo} areas={catalogos.areas} />;
}
