/** @format */

import type { Metadata } from "next";
import { modoDemo } from "@/server/lib/fuente-datos";
import { unstable_rethrow } from "next/navigation";
import { ErrorCarga } from "@/modules/shared";
import { getLiquidacion, getLiquidacionesPendientes, type ILiquidacion } from "@/server/domains/nomina/liquidacion";
import type { IContrato } from "@/server/domains/gestion-humana/contratos";
import { LiquidacionManager } from "@/modules/nomina/liquidacion";

export const metadata: Metadata = { title: "Liquidación definitiva" };

export default async function LiquidacionPage() {
  let pendientes: IContrato[];
  let inicial: ILiquidacion | null;
  try {
    pendientes = await getLiquidacionesPendientes();
    inicial = pendientes[0] ? await getLiquidacion(pendientes[0].id) : null;
  } catch (e) {
    unstable_rethrow(e);
    return <ErrorCarga recurso="las liquidaciones" detalle={(e as Error).message} />;
  }
  return <LiquidacionManager demo={modoDemo()} pendientes={pendientes} inicial={inicial} />;
}
