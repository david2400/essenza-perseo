/** @format */

import type { Metadata } from "next";
import { unstable_rethrow } from "next/navigation";
import { ErrorCarga } from "@/modules/shared";
import { getRegistrosVarios, registrosEsDemo, type Registro } from "@/server/domains/tablas/registros";
import { CentrosUsuarioManager } from "@/modules/contabilidad/centros-usuario";

export const metadata: Metadata = { title: "Centros contables por usuario" };

export default async function CentrosUsuarioPage() {
  let datos: Record<"centros-usuario" | "centros" | "subcentros", Registro[]>;
  try {
    datos = await getRegistrosVarios(["centros-usuario", "centros", "subcentros"] as const);
  } catch (e) {
    unstable_rethrow(e);
    return <ErrorCarga recurso="los centros por usuario" detalle={(e as Error).message} />;
  }
  return <CentrosUsuarioManager datos={datos} demo={registrosEsDemo(["centros-usuario", "centros", "subcentros"])} />;
}
