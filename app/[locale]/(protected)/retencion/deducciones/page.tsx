/** @format */

import type { Metadata } from "next";
import { unstable_rethrow } from "next/navigation";
import { ErrorCarga } from "@/modules/shared";
import { modoDemo } from "@/server/lib/fuente-datos";
import { getEmpleadosResumen } from "@/server/domains/gestion-humana/empleados";
import { DeduccionesManager, type IEmpleadoRetencion } from "@/modules/retencion/deducciones";

export const metadata: Metadata = { title: "Deducciones y rentas exentas" };

export default async function DeduccionesPage() {
  let empleados: IEmpleadoRetencion[];
  try {
    empleados = (await getEmpleadosResumen()).map((x) => ({ id: x.id, cedula: x.cedula, nombre: x.nombre }));
  } catch (e) {
    unstable_rethrow(e);
    return <ErrorCarga recurso="los funcionarios" detalle={(e as Error).message} />;
  }
  return <DeduccionesManager demo={modoDemo()} empleados={empleados} />;
}
