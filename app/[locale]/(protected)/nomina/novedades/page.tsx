/** @format */

import type { Metadata } from "next";
import { modoDemo } from "@/server/lib/fuente-datos";
import { unstable_rethrow } from "next/navigation";
import { ErrorCarga } from "@/modules/shared";
import { getConceptosNovedad, getFrecuenciasNovedad, getNovedades, type IConceptoNovedad, type IFrecuencia, type INovedadNomina } from "@/server/domains/nomina/novedades";
import { getEmpleadosResumen, type IEmpleadoResumen, recortarEmpleados, CAMPOS_NOVEDAD } from "@/server/domains/gestion-humana/empleados";
import { NovedadesManager } from "@/modules/nomina/novedades";

export const metadata: Metadata = { title: "Novedades de nómina" };

export default async function NovedadesPage({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  const { tab } = await searchParams;
  let novedades: INovedadNomina[];
  let conceptos: IConceptoNovedad[];
  let frecuencias: IFrecuencia[];
  let empleados: IEmpleadoResumen[];
  try {
    [novedades, conceptos, frecuencias, empleados] = await Promise.all([getNovedades(), getConceptosNovedad(), getFrecuenciasNovedad(), getEmpleadosResumen()]);
  } catch (e) {
    unstable_rethrow(e);
    return <ErrorCarga recurso="las novedades" detalle={(e as Error).message} />;
  }
  return <NovedadesManager demo={modoDemo()} novedades={novedades} conceptos={conceptos} frecuencias={frecuencias} empleados={recortarEmpleados(empleados.filter((e) => e.estado === "Activo"), CAMPOS_NOVEDAD)} tab={tab} />;
}
