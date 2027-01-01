/** @format */

import type { Metadata } from "next";
import { unstable_rethrow } from "next/navigation";
import { ErrorCarga } from "@/modules/shared";
import { getRegistros, getRegistrosVarios, registrosEsDemo, type Registro } from "@/server/domains/tablas/registros";
import { CiudadesManager } from "@/modules/tablas/ciudades";

export const metadata: Metadata = { title: "Ciudades y centros de trabajo" };

export default async function CiudadesPage() {
  let datos: Record<"centros-trabajo" | "tarifas-arl", Registro[]>;
  let ciudades: Registro[] | null;
  try {
    [datos, ciudades] = await Promise.all([
      getRegistrosVarios(["centros-trabajo", "tarifas-arl"] as const),
      // Vienen de parametros: si no responde, los centros de trabajo se pueden seguir administrando.
      getRegistros("ciudades").catch((e) => {
        unstable_rethrow(e);
        return null;
      }),
    ]);
  } catch (e) {
    unstable_rethrow(e);
    return <ErrorCarga recurso="las ciudades" detalle={(e as Error).message} />;
  }
  return <CiudadesManager datos={datos} ciudades={ciudades} demo={registrosEsDemo(["ciudades", "centros-trabajo", "tarifas-arl"])} />;
}
