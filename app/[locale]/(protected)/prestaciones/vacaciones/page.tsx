/** @format */

import type { Metadata } from "next";
import { unstable_rethrow } from "next/navigation";
import { ErrorCarga } from "@/modules/shared";
import { getEstadoVacaciones, getVacacionesProgramadas, type IEstadoVacaciones, type IVacacionProgramada } from "@/server/domains/prestaciones/vacaciones";
import { VacacionesManager } from "@/modules/prestaciones/vacaciones";

export const metadata: Metadata = { title: "Vacaciones" };

export default async function VacacionesPage() {
  let estado: IEstadoVacaciones[];
  let programadas: IVacacionProgramada[];
  try {
    [estado, programadas] = await Promise.all([getEstadoVacaciones(), getVacacionesProgramadas()]);
  } catch (e) {
    unstable_rethrow(e);
    return <ErrorCarga recurso="las vacaciones" detalle={(e as Error).message} />;
  }
  return <VacacionesManager estado={estado} programadas={programadas} />;
}
