/** @format */

import type { Metadata } from "next";
import { unstable_rethrow } from "next/navigation";
import { ErrorCarga } from "@/modules/shared";
import { getCreditosPuntosVenta, getPuntosVenta, type ICreditoPuntoVenta, type IPuntoVenta } from "@/server/domains/servicios/puntos-venta";
import { PuntosVentaManager } from "@/modules/servicios/puntos-venta";

const RANGO = { desde: "2026-12-01", hasta: "2026-12-15" };

export const metadata: Metadata = { title: "Puntos de venta" };

export default async function PuntosVentaPage() {
  let puntos: IPuntoVenta[];
  let creditos: ICreditoPuntoVenta[];
  try {
    [puntos, creditos] = await Promise.all([getPuntosVenta(), getCreditosPuntosVenta(RANGO.desde, RANGO.hasta)]);
  } catch (e) {
    unstable_rethrow(e);
    return <ErrorCarga recurso="los puntos de venta" detalle={(e as Error).message} />;
  }
  return <PuntosVentaManager puntos={puntos} creditos={creditos} rango={RANGO} />;
}
