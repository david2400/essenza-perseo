/** @format */

import type { Metadata } from "next";
import { unstable_rethrow } from "next/navigation";
import { ErrorCarga } from "@/modules/shared";
import { getRegistrosVarios, registrosEsDemo, type Registro } from "@/server/domains/tablas/registros";
import { JornadasManager } from "@/modules/organizacion/jornadas";

export const metadata: Metadata = { title: "Jornadas" };

export default async function JornadasPage() {
  let datos: Record<"jornadas", Registro[]>;
  try {
    datos = await getRegistrosVarios(["jornadas"] as const);
  } catch (e) {
    unstable_rethrow(e);
    return <ErrorCarga recurso="las jornadas" detalle={(e as Error).message} />;
  }
  return <JornadasManager datos={datos} demo={registrosEsDemo(["jornadas"])} />;
}
