/** @format */

import type { Metadata } from "next";
import { unstable_rethrow } from "next/navigation";
import { ErrorCarga } from "@/modules/shared";
import { modoDemo } from "@/server/lib/fuente-datos";
import { CAMPOS_BUSQUEDA, getEmpleadosResumen, recortarEmpleados, type IEmpleadoResumen } from "@/server/domains/gestion-humana/empleados";
import { informeVacacionesFuncionario, type IInformeVacacionesFuncionario } from "@/server/domains/prestaciones/vacaciones";
import { VacacionesFuncionarioManager } from "@/modules/informes/vacaciones";

export const metadata: Metadata = { title: "Vacaciones por funcionario" };

export default async function VacacionesFuncionarioPage({ searchParams }: { searchParams: Promise<{ empleado?: string }> }) {
  const { empleado } = await searchParams;
  const id = Number(empleado) || null;
  let empleados: IEmpleadoResumen[];
  let informe: IInformeVacacionesFuncionario | null;
  try {
    [empleados, informe] = await Promise.all([getEmpleadosResumen(), id ? informeVacacionesFuncionario(id) : Promise.resolve(null)]);
  } catch (e) {
    unstable_rethrow(e);
    return <ErrorCarga recurso="el informe de vacaciones" detalle={(e as Error).message} />;
  }
  return <VacacionesFuncionarioManager demo={modoDemo()} empleados={recortarEmpleados(empleados, CAMPOS_BUSQUEDA)} empleadoId={id} informe={informe} />;
}
