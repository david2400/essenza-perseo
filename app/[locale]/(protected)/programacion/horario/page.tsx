/** @format */

import type { Metadata } from "next";
import { unstable_rethrow } from "next/navigation";
import { ErrorCarga } from "@/modules/shared";
import { modoDemo } from "@/server/lib/fuente-datos";
import { getRegistrosVarios } from "@/server/domains/tablas/registros";
import { getProgramacion, type IProgramacionMes } from "@/server/domains/programacion/horario";
import { leerPeriodo, numeroODefecto } from "@/server/domains/programacion/periodo";
import { HorarioManager } from "@/modules/programacion/horario";

export const metadata: Metadata = { title: "Programación de horarios" };

type Op = { valor: string; texto: string };
const opciones = (xs: unknown): Op[] => (xs as Record<string, unknown>[]).filter((r) => r.estado !== "I").map((r) => ({ valor: String(r.id), texto: String(r.nombre ?? r.id) }));

export default async function HorarioPage({ searchParams }: { searchParams: Promise<{ anio?: string; mes?: string; unidad?: string; area?: string }> }) {
  const sp = await searchParams;
  const { anio, mes } = leerPeriodo(sp.anio, sp.mes);
  const areaId = numeroODefecto(sp.area);
  let programacion: IProgramacionMes;
  let unidades: Op[];
  let areas: Op[];
  let unidadId: number | null = null;
  try {
    const reg = await getRegistrosVarios(["unidades", "areas"] as const);
    unidades = opciones(reg.unidades);
    areas = opciones(reg.areas);
    // La programación de toda la empresa (700 a 1000 empleados) pesa varios MB: sin unidad en la URL
    // se abre la primera; "Todas" sigue disponible en el selector.
    unidadId = sp.unidad === "todas" ? null : (numeroODefecto(sp.unidad) ?? (unidades[0] ? Number(unidades[0].valor) : null));
    programacion = await getProgramacion(anio, mes, unidadId, areaId, null);
  } catch (e) {
    unstable_rethrow(e);
    return <ErrorCarga recurso="la programación" detalle={(e as Error).message} />;
  }
  return <HorarioManager demo={modoDemo()} programacion={programacion} unidades={unidades} areas={areas} unidadId={unidadId} areaId={areaId} />;
}
