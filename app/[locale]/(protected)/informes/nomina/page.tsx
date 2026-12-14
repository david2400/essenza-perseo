/** @format */

import type { Metadata } from "next";
import { unstable_rethrow } from "next/navigation";
import { ErrorCarga } from "@/modules/shared";
import { getReporteNomina, type IFilaNominaArea } from "@/server/domains/informes/nomina";
import { ReporteNominaManager } from "@/modules/informes/nomina";

export const metadata: Metadata = { title: "Nómina por áreas" };

export default async function ReporteNominaPage() {
  let filas: IFilaNominaArea[];
  try {
    filas = await getReporteNomina(2026);
  } catch (e) {
    unstable_rethrow(e);
    return <ErrorCarga recurso="el reporte de nómina" detalle={(e as Error).message} />;
  }
  return <ReporteNominaManager initialData={filas} anio={2026} />;
}
