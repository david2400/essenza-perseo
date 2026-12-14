/** @format */

import type { Metadata } from "next";
import { unstable_rethrow } from "next/navigation";
import { ErrorCarga } from "@/modules/shared";
import { getContabilizacionDotacion, getEntregasDotacion, type IContabilizacionDotacion, type IEntregaDotacion } from "@/server/domains/dotacion/entrega";
import { getRegistros, type Registro } from "@/server/domains/tablas/registros";
import { EntregaDotacionManager } from "@/modules/dotacion/entrega";

export const metadata: Metadata = { title: "Asignar y entregar dotación" };

export default async function EntregaDotacionPage() {
  let entregas: IEntregaDotacion[];
  let dotaciones: Registro[];
  let contabilizacion: IContabilizacionDotacion;
  try {
    [entregas, dotaciones, contabilizacion] = await Promise.all([getEntregasDotacion(), getRegistros("dotaciones"), getContabilizacionDotacion(2026, 11)]);
  } catch (e) {
    unstable_rethrow(e);
    return <ErrorCarga recurso="las entregas de dotación" detalle={(e as Error).message} />;
  }
  return <EntregaDotacionManager initialData={entregas} dotaciones={dotaciones.filter((d) => d.estado !== "I").map((d) => String(d.nombre))} contabilizacion={contabilizacion} />;
}
