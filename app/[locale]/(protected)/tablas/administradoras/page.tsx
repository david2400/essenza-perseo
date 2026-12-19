/** @format */

import type { Metadata } from "next";
import { unstable_rethrow } from "next/navigation";
import { ErrorCarga } from "@/modules/shared";
import { getRegistrosVarios, registrosEsDemo, type Registro } from "@/server/domains/tablas/registros";
import { AdministradorasManager } from "@/modules/tablas/administradoras";

export const metadata: Metadata = { title: "Administradoras" };

export default async function AdministradorasPage() {
  let datos: Record<"eps" | "afp" | "cesantias" | "cajas" | "arl" | "tarifas-arl", Registro[]>;
  try {
    datos = await getRegistrosVarios(["eps", "afp", "cesantias", "cajas", "arl", "tarifas-arl"] as const);
  } catch (e) {
    unstable_rethrow(e);
    return <ErrorCarga recurso="las administradoras" detalle={(e as Error).message} />;
  }
  return <AdministradorasManager datos={datos} demo={registrosEsDemo(["eps", "afp", "cesantias", "cajas", "arl", "tarifas-arl"])} />;
}
