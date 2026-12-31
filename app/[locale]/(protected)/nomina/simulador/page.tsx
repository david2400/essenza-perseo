/** @format */

import type { Metadata } from "next";
import { unstable_rethrow } from "next/navigation";
import { ErrorCarga } from "@/modules/shared";
import { modoDemo } from "@/server/lib/fuente-datos";
import { getEmpleadosResumen, type IEmpleadoResumen, recortarEmpleados, CAMPOS_SELECTOR } from "@/server/domains/gestion-humana/empleados";
import { SimuladorManager } from "@/modules/nomina/simulador";

export const metadata: Metadata = { title: "Simulador de liquidación" };

export default async function SimuladorPage() {
  let empleados: IEmpleadoResumen[];
  try {
    empleados = await getEmpleadosResumen();
  } catch (e) {
    unstable_rethrow(e);
    return <ErrorCarga recurso="los empleados" detalle={(e as Error).message} />;
  }
  return <SimuladorManager demo={modoDemo()} empleados={recortarEmpleados(empleados.filter((e) => e.estado === "Activo"), CAMPOS_SELECTOR)} />;
}
