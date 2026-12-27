/** @format */

import type { Metadata } from "next";
import { unstable_rethrow } from "next/navigation";
import { ErrorCarga } from "@/modules/shared";
import { modoDemo } from "@/server/lib/fuente-datos";
import { getAdministradorasIc, type IAdministradora } from "@/server/domains/nomina/incapacidades";
import { getEmpleadosResumen, type IEmpleadoResumen } from "@/server/domains/gestion-humana/empleados";
import { IncapacidadesManager } from "@/modules/nomina/incapacidades";

export const metadata: Metadata = { title: "Cartera de incapacidades" };

export default async function IncapacidadesPage() {
  let administradoras: IAdministradora[];
  let empleados: IEmpleadoResumen[];
  try {
    [administradoras, empleados] = await Promise.all([getAdministradorasIc(), getEmpleadosResumen()]);
  } catch (e) {
    unstable_rethrow(e);
    return <ErrorCarga recurso="la cartera de incapacidades" detalle={(e as Error).message} />;
  }
  // Se incluyen retirados: la cartera puede tener incapacidades de funcionarios que ya no están activos.
  const lista = empleados.map((e) => ({ id: e.id, cedula: e.cedula, nombre: e.nombre }));
  return <IncapacidadesManager demo={modoDemo()} administradoras={administradoras} empleados={lista} />;
}
