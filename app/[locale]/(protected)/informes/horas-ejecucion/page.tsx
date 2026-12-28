/** @format */

import type { Metadata } from "next";
import { unstable_rethrow } from "next/navigation";
import { ErrorCarga } from "@/modules/shared";
import { modoDemo } from "@/server/lib/fuente-datos";
import { getHorasEjecucion, type IFiltroHorasEjecucion, type IReporteHorasEjecucion } from "@/server/domains/informes/horas-ejecucion";
import { mesActual } from "@/server/domains/programacion/periodo";
import { HorasEjecucionManager } from "@/modules/informes/horas-ejecucion";

export const metadata: Metadata = { title: "Programación vs. ejecución de horas" };

export default async function HorasEjecucionPage() {
  const filtro: IFiltroHorasEjecucion = { ...mesActual(), agrupar: "area", medida: "valor" };
  let datos: IReporteHorasEjecucion;
  try {
    datos = await getHorasEjecucion(filtro);
  } catch (e) {
    unstable_rethrow(e);
    return <ErrorCarga recurso="el reporte de programación contra ejecución" detalle={(e as Error).message} />;
  }
  return <HorasEjecucionManager demo={modoDemo()} filtroInicial={filtro} inicial={datos} />;
}
