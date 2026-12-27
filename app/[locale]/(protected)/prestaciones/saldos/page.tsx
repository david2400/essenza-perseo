/** @format */

import type { Metadata } from "next";
import { unstable_rethrow } from "next/navigation";
import { ErrorCarga } from "@/modules/shared";
import { modoDemo } from "@/server/lib/fuente-datos";
import { getEmpleadosResumen, type IEmpleadoResumen } from "@/server/domains/gestion-humana/empleados";
import { SaldosManager } from "@/modules/prestaciones/saldos";

export const metadata: Metadata = { title: "Saldos de prestaciones por contrato" };

export default async function SaldosPage() {
  let empleados: IEmpleadoResumen[];
  try {
    empleados = await getEmpleadosResumen();
  } catch (e) {
    unstable_rethrow(e);
    return <ErrorCarga recurso="los saldos de prestaciones" detalle={(e as Error).message} />;
  }
  const lista = empleados.filter((e) => e.estado === "Activo").map((e) => ({ id: e.id, cedula: e.cedula, nombre: e.nombre }));
  return <SaldosManager demo={modoDemo()} empleados={lista} />;
}
