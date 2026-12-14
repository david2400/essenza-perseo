/** @format */

import type { Metadata } from "next";
import { unstable_rethrow } from "next/navigation";
import { ErrorCarga } from "@/modules/shared";
import { getEstadoVacaciones, getHistorialVacaciones, type IEstadoVacaciones, type IPeriodoVacaciones } from "@/server/domains/prestaciones/vacaciones";
import { VacacionesFuncionarioManager } from "@/modules/informes/vacaciones";

export const metadata: Metadata = { title: "Vacaciones por funcionario" };

export default async function VacacionesFuncionarioPage({ searchParams }: { searchParams: Promise<{ empleado?: string }> }) {
  const { empleado } = await searchParams;
  const id = Number(empleado) || null;
  let empleados: IEstadoVacaciones[];
  let historial: IPeriodoVacaciones[];
  try {
    [empleados, historial] = await Promise.all([getEstadoVacaciones(), id ? getHistorialVacaciones(id) : Promise.resolve([])]);
  } catch (e) {
    unstable_rethrow(e);
    return <ErrorCarga recurso="el informe de vacaciones" detalle={(e as Error).message} />;
  }
  return <VacacionesFuncionarioManager empleados={empleados} empleadoId={id} historial={historial} />;
}
