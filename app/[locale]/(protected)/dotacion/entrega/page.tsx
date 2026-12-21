/** @format */

import type { Metadata } from "next";
import { unstable_rethrow } from "next/navigation";
import { ErrorCarga } from "@/modules/shared";
import { modoDemo } from "@/server/lib/fuente-datos";
import { getEntregasDotacion, getPaquetesDotacion, type IEntregaDotacion, type IPaqueteDotacion } from "@/server/domains/dotacion/entrega";
import { EntregaDotacionManager } from "@/modules/dotacion/entrega";

export const metadata: Metadata = { title: "Entrega de dotación" };

export default async function EntregaDotacionPage() {
  let paquetes: IPaqueteDotacion[];
  let entregas: IEntregaDotacion[];
  try {
    [paquetes, entregas] = await Promise.all([getPaquetesDotacion(), getEntregasDotacion()]);
  } catch (e) {
    unstable_rethrow(e);
    return <ErrorCarga recurso="las entregas de dotación" detalle={(e as Error).message} />;
  }
  return <EntregaDotacionManager demo={modoDemo()} paquetes={paquetes} entregas={entregas} />;
}
