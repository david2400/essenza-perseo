/** @format */

import type { Metadata } from "next";
import { unstable_rethrow } from "next/navigation";
import { ErrorCarga } from "@/modules/shared";
import { getRegistrosVarios, registrosEsDemo, type Registro } from "@/server/domains/tablas/registros";
import { EquivalenciasManager } from "@/modules/nomina/equivalencias";

export const metadata: Metadata = { title: "Equivalencias de conceptos" };

export default async function EquivalenciasPage() {
  let datos: Record<"equivalencias" | "conceptos", Registro[]>;
  try {
    datos = await getRegistrosVarios(["equivalencias", "conceptos"] as const);
  } catch (e) {
    unstable_rethrow(e);
    return <ErrorCarga recurso="las equivalencias" detalle={(e as Error).message} />;
  }
  return <EquivalenciasManager datos={datos} demo={registrosEsDemo(["equivalencias", "conceptos"])} />;
}
