/** @format */

import type { Metadata } from "next";
import { modoDemo } from "@/server/lib/fuente-datos";
import { unstable_rethrow } from "next/navigation";
import { ErrorCarga } from "@/modules/shared";
import { getCreditosPuntosVenta, getPuntosVenta, type ICreditoPuntoVenta, type IPuntoVenta } from "@/server/domains/servicios/puntos-venta";
import { PuntosVentaManager } from "@/modules/servicios/puntos-venta";
import { hoyColombia } from "@/components/perseo/formato";

/** Mes en curso hasta hoy (con datos de ejemplo, la primera quincena de diciembre de 2026). */
function rango() {
  if (modoDemo()) return { desde: "2026-12-01", hasta: "2026-12-15" };
  const hoy = hoyColombia();
  return { desde: `${hoy.slice(0, 8)}01`, hasta: hoy };
}

export const metadata: Metadata = { title: "Puntos de venta" };

export default async function PuntosVentaPage() {
  let puntos: IPuntoVenta[];
  let creditos: ICreditoPuntoVenta[];
  const RANGO = rango();
  try {
    [puntos, creditos] = await Promise.all([getPuntosVenta(), getCreditosPuntosVenta(RANGO.desde, RANGO.hasta)]);
  } catch (e) {
    unstable_rethrow(e);
    return <ErrorCarga recurso="los puntos de venta" detalle={(e as Error).message} />;
  }
  return <PuntosVentaManager demo={modoDemo()} puntos={puntos} creditos={creditos} rango={RANGO} />;
}
