/** @format */

import type { Metadata } from "next";
import { unstable_rethrow } from "next/navigation";
import { ErrorCarga } from "@/modules/shared";
import { modoDemo } from "@/server/lib/fuente-datos";
import { getSuplementarios, type ISuplementarios } from "@/server/domains/informes/suplementarios";
import { leerPeriodo } from "@/server/domains/programacion/periodo";
import { SuplementariosManager } from "@/modules/informes/suplementarios";

export const metadata: Metadata = { title: "Horas suplementarias" };

export default async function SuplementariosPage({ searchParams }: { searchParams: Promise<{ anio?: string; mes?: string }> }) {
  const sp = await searchParams;
  const { anio, mes } = leerPeriodo(sp.anio, sp.mes);
  let datos: ISuplementarios;
  try {
    datos = await getSuplementarios(anio, mes);
  } catch (e) {
    unstable_rethrow(e);
    return <ErrorCarga recurso="las horas suplementarias" detalle={(e as Error).message} />;
  }
  return <SuplementariosManager demo={modoDemo()} datos={datos} />;
}
