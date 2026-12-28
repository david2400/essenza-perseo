/** @format */

import type { Metadata } from "next";
import { unstable_rethrow } from "next/navigation";
import { ErrorCarga } from "@/modules/shared";
import { modoDemo } from "@/server/lib/fuente-datos";
import { getPeriodosAprendiz, type IPeriodoAprendiz } from "@/server/domains/gestion-humana/aprendices";
import { getEmpleadosResumen, type IEmpleadoResumen, recortarEmpleados, CAMPOS_BUSQUEDA } from "@/server/domains/gestion-humana/empleados";
import { AprendicesManager } from "@/modules/gestion-humana/aprendices";

export const metadata: Metadata = { title: "Periodos de aprendices" };

export default async function AprendicesPage() {
  let periodos: IPeriodoAprendiz[];
  let empleados: IEmpleadoResumen[];
  try {
    [periodos, empleados] = await Promise.all([getPeriodosAprendiz(), getEmpleadosResumen()]);
  } catch (e) {
    unstable_rethrow(e);
    return <ErrorCarga recurso="los periodos de aprendices" detalle={(e as Error).message} />;
  }
  return <AprendicesManager demo={modoDemo()} inicial={periodos} empleados={recortarEmpleados(empleados, CAMPOS_BUSQUEDA)} />;
}
