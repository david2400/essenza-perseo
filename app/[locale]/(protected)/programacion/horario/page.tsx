/** @format */

import type { Metadata } from "next";
import { unstable_rethrow } from "next/navigation";
import { ErrorCarga } from "@/modules/shared";
import { getAreasProgramacion, getProgramacion, type IProgramacion } from "@/server/domains/programacion/horario";
import { HorarioManager } from "@/modules/programacion/horario";

export const metadata: Metadata = { title: "Programación de horarios" };

export default async function HorarioPage({ searchParams }: { searchParams: Promise<{ area?: string }> }) {
  const { area } = await searchParams;
  let areas: string[];
  let programacion: IProgramacion;
  try {
    areas = await getAreasProgramacion();
    programacion = await getProgramacion(area && areas.includes(area) ? area : (areas[0] ?? ""));
  } catch (e) {
    unstable_rethrow(e);
    return <ErrorCarga recurso="la programación" detalle={(e as Error).message} />;
  }
  return <HorarioManager programacion={programacion} areas={areas} />;
}
