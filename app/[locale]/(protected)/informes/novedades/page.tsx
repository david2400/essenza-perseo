/** @format */

import type { Metadata } from "next";
import { unstable_rethrow } from "next/navigation";
import { ErrorCarga } from "@/modules/shared";
import { modoDemo } from "@/server/lib/fuente-datos";
import { getEmpleadosResumen, recortarEmpleados, CAMPOS_BUSQUEDA } from "@/server/domains/gestion-humana/empleados";
import { getRegistrosVarios } from "@/server/domains/tablas/registros";
import { ReporteNovedadesManager } from "@/modules/informes/novedades";

export const metadata: Metadata = { title: "Reporte de novedades" };

const opciones = (xs: unknown) => (xs as Record<string, unknown>[]).filter((r) => r.estado !== "I").map((r) => ({ valor: String(r.id), texto: String(r.nombre ?? r.id) }));

export default async function ReporteNovedadesPage() {
  let unidades: { valor: string; texto: string }[];
  let areas: { valor: string; texto: string }[];
  let empleados: { id: number; cedula: string; nombre: string }[];
  try {
    const [reg, e] = await Promise.all([getRegistrosVarios(["unidades", "areas"] as const), getEmpleadosResumen()]);
    unidades = opciones(reg.unidades);
    areas = opciones(reg.areas);
    empleados = e.map((x) => ({ id: x.id, cedula: x.cedula, nombre: x.nombre }));
  } catch (e) {
    unstable_rethrow(e);
    return <ErrorCarga recurso="el reporte de novedades" detalle={(e as Error).message} />;
  }
  return <ReporteNovedadesManager demo={modoDemo()} unidades={unidades} areas={areas} empleados={recortarEmpleados(empleados, CAMPOS_BUSQUEDA)} />;
}
