/** @format */

import type { Metadata } from "next";
import { unstable_rethrow } from "next/navigation";
import { ErrorCarga } from "@/modules/shared";
import { getRegistrosVarios, registrosEsDemo, type Registro } from "@/server/domains/tablas/registros";
import { getPapelesConceptos, type IPapelesConceptos } from "@/server/domains/configuracion/conceptos";
import { ConceptosManager } from "@/modules/configuracion/conceptos";

export const metadata: Metadata = { title: "Conceptos de nómina" };

export default async function ConceptosPage() {
  let datos: Record<"conceptos", Registro[]>;
  let papeles: IPapelesConceptos;
  try {
    [datos, papeles] = await Promise.all([getRegistrosVarios(["conceptos"] as const), getPapelesConceptos()]);
  } catch (e) {
    unstable_rethrow(e);
    return <ErrorCarga recurso="los conceptos" detalle={(e as Error).message} />;
  }
  return <ConceptosManager datos={datos} papeles={papeles} demo={registrosEsDemo(["conceptos"])} />;
}
