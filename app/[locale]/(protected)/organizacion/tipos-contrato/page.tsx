/** @format */

import type { Metadata } from "next";
import { unstable_rethrow } from "next/navigation";
import { ErrorCarga } from "@/modules/shared";
import { getRegistrosVarios, registrosEsDemo, type Registro } from "@/server/domains/tablas/registros";
import { TiposContratoManager } from "@/modules/organizacion/tipos-contrato";

export const metadata: Metadata = { title: "Tipos de contrato" };

export default async function TiposContratoPage() {
  let datos: Record<"tipos-contrato" | "frecuencias", Registro[]>;
  try {
    datos = await getRegistrosVarios(["tipos-contrato", "frecuencias"] as const);
  } catch (e) {
    unstable_rethrow(e);
    return <ErrorCarga recurso="los tipos de contrato" detalle={(e as Error).message} />;
  }
  return <TiposContratoManager datos={datos} demo={registrosEsDemo(["tipos-contrato", "frecuencias"])} />;
}
