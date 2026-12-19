/** @format */

import type { Metadata } from "next";
import { unstable_rethrow } from "next/navigation";
import { ErrorCarga } from "@/modules/shared";
import { getRegistrosVarios, registrosEsDemo, type Registro } from "@/server/domains/tablas/registros";
import { CiudadesManager } from "@/modules/tablas/ciudades";

export const metadata: Metadata = { title: "Ciudades y centros de trabajo" };

export default async function CiudadesPage() {
  let datos: Record<"ciudades" | "centros-trabajo" | "tarifas-arl", Registro[]>;
  try {
    datos = await getRegistrosVarios(["ciudades", "centros-trabajo", "tarifas-arl"] as const);
  } catch (e) {
    unstable_rethrow(e);
    return <ErrorCarga recurso="las ciudades" detalle={(e as Error).message} />;
  }
  return <CiudadesManager datos={datos} demo={registrosEsDemo(["ciudades", "centros-trabajo", "tarifas-arl"])} />;
}
