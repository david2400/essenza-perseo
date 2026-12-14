/** @format */

import type { Metadata } from "next";
import { unstable_rethrow } from "next/navigation";
import { ErrorCarga } from "@/modules/shared";
import { getEmpleados, type IEmpleado } from "@/server/domains/gestion-humana/empleados";
import { SimuladorManager } from "@/modules/nomina/simulador";

export const metadata: Metadata = { title: "Simulador de liquidación" };

export default async function SimuladorPage() {
  let empleados: IEmpleado[];
  try {
    empleados = await getEmpleados();
  } catch (e) {
    unstable_rethrow(e);
    return <ErrorCarga recurso="los empleados" detalle={(e as Error).message} />;
  }
  return <SimuladorManager empleados={empleados.filter((e) => e.estado === "Activo")} />;
}
