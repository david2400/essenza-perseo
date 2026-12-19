/** @format */

import type { Metadata } from "next";
import { unstable_rethrow } from "next/navigation";
import { ErrorCarga } from "@/modules/shared";
import { getRegistrosVarios, registrosEsDemo, type Registro } from "@/server/domains/tablas/registros";
import { CentrosManager } from "@/modules/tablas/centros";

export const metadata: Metadata = { title: "Centros de operación y costo" };

export default async function CentrosPage() {
  let datos: Record<"centros" | "subcentros" | "unidades", Registro[]>;
  try {
    datos = await getRegistrosVarios(["centros", "subcentros", "unidades"] as const);
  } catch (e) {
    unstable_rethrow(e);
    return <ErrorCarga recurso="los centros" detalle={(e as Error).message} />;
  }
  return <CentrosManager datos={datos} demo={registrosEsDemo(["centros", "subcentros", "unidades"])} />;
}
