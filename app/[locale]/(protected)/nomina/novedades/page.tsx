/** @format */

import type { Metadata } from "next";
import { modoDemo } from "@/server/lib/fuente-datos";
import { unstable_rethrow } from "next/navigation";
import { ErrorCarga } from "@/modules/shared";
import { getConceptosNovedad, getNovedades, type IConceptoNomina, type INovedad } from "@/server/domains/nomina/novedades";
import { getEmpleadosResumen, type IEmpleadoResumen, recortarEmpleados, CAMPOS_NOVEDAD } from "@/server/domains/gestion-humana/empleados";
import { NovedadesManager } from "@/modules/nomina/novedades";

export const metadata: Metadata = { title: "Novedades de nómina" };

export default async function NovedadesPage({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  const { tab } = await searchParams;
  let novedades: INovedad[];
  let conceptos: IConceptoNomina[];
  let empleados: IEmpleadoResumen[];
  try {
    [novedades, conceptos, empleados] = await Promise.all([getNovedades(), getConceptosNovedad(), getEmpleadosResumen()]);
  } catch (e) {
    unstable_rethrow(e);
    return <ErrorCarga recurso="las novedades" detalle={(e as Error).message} />;
  }
  return <NovedadesManager demo={modoDemo()} initialData={novedades} conceptos={conceptos} empleados={recortarEmpleados(empleados.filter((e) => e.estado === "Activo"), CAMPOS_NOVEDAD)} tab={tab} />;
}
