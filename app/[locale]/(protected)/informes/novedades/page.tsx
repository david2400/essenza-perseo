/** @format */

import type { Metadata } from "next";
import { unstable_rethrow } from "next/navigation";
import { ErrorCarga } from "@/modules/shared";
import { getReporteNovedades, type IFilaReporteNovedad } from "@/server/domains/informes/novedades";
import { ReporteNovedadesManager } from "@/modules/informes/novedades";

export const metadata: Metadata = { title: "Reporte de novedades" };

export default async function ReporteNovedadesPage() {
  let filas: IFilaReporteNovedad[];
  try {
    filas = await getReporteNovedades();
  } catch (e) {
    unstable_rethrow(e);
    return <ErrorCarga recurso="el reporte de novedades" detalle={(e as Error).message} />;
  }
  return <ReporteNovedadesManager initialData={filas} />;
}
