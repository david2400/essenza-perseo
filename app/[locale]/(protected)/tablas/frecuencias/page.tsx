/** @format */

import type { Metadata } from "next";
import { unstable_rethrow } from "next/navigation";
import { ErrorCarga } from "@/modules/shared";
import { getRegistrosVarios, registrosEsDemo, type Registro } from "@/server/domains/tablas/registros";
import { FrecuenciasManager } from "@/modules/tablas/frecuencias";

export const metadata: Metadata = { title: "Frecuencias y motivos" };

export default async function FrecuenciasPage() {
  let datos: Record<"frecuencias" | "motivos-retiro" | "tipos-periodo", Registro[]>;
  try {
    datos = await getRegistrosVarios(["frecuencias", "motivos-retiro", "tipos-periodo"] as const);
  } catch (e) {
    unstable_rethrow(e);
    return <ErrorCarga recurso="las frecuencias" detalle={(e as Error).message} />;
  }
  return <FrecuenciasManager datos={datos} demo={registrosEsDemo(["frecuencias", "motivos-retiro", "tipos-periodo"])} />;
}
