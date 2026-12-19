/** @format */

import type { Metadata } from "next";
import { unstable_rethrow } from "next/navigation";
import { ErrorCarga } from "@/modules/shared";
import { getRegistrosVarios, registrosEsDemo, type Registro } from "@/server/domains/tablas/registros";
import { EstructuraManager } from "@/modules/organizacion/estructura";

export const metadata: Metadata = { title: "Estructura organizacional" };

export default async function EstructuraPage() {
  let datos: Record<"unidades" | "areas" | "cargos", Registro[]>;
  try {
    datos = await getRegistrosVarios(["unidades", "areas", "cargos"] as const);
  } catch (e) {
    unstable_rethrow(e);
    return <ErrorCarga recurso="la estructura organizacional" detalle={(e as Error).message} />;
  }
  return <EstructuraManager datos={datos} demo={registrosEsDemo(["unidades", "areas", "cargos"])} />;
}
