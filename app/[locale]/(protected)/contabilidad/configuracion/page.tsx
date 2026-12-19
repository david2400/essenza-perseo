/** @format */

import type { Metadata } from "next";
import { unstable_rethrow } from "next/navigation";
import { ErrorCarga } from "@/modules/shared";
import { getRegistrosVarios, registrosEsDemo, type Registro } from "@/server/domains/tablas/registros";
import { ConfiguracionContableManager } from "@/modules/contabilidad/configuracion";

export const metadata: Metadata = { title: "Configuración contable" };

export default async function ConfiguracionContablePage() {
  let datos: Record<"puc" | "acumuladores" | "distribucion" | "conceptos" | "centros", Registro[]>;
  try {
    datos = await getRegistrosVarios(["puc", "acumuladores", "distribucion", "conceptos", "centros"] as const);
  } catch (e) {
    unstable_rethrow(e);
    return <ErrorCarga recurso="la configuración contable" detalle={(e as Error).message} />;
  }
  return <ConfiguracionContableManager datos={datos} demo={registrosEsDemo(["puc", "acumuladores", "distribucion", "conceptos", "centros"])} />;
}
