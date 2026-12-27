/** @format */

import type { Metadata } from "next";
import { unstable_rethrow } from "next/navigation";
import { ErrorCarga } from "@/modules/shared";
import { modoDemo } from "@/server/lib/fuente-datos";
import { getConceptosPrestamo, type IConceptoPrestamo } from "@/server/domains/nomina/prestamos";
import { getEmpleadosResumen, type IEmpleadoResumen } from "@/server/domains/gestion-humana/empleados";
import { PrestamosManager } from "@/modules/nomina/prestamos";

export const metadata: Metadata = { title: "Préstamos de nómina" };

export default async function PrestamosPage() {
  let conceptos: IConceptoPrestamo[];
  let empleados: IEmpleadoResumen[];
  try {
    [conceptos, empleados] = await Promise.all([getConceptosPrestamo(), getEmpleadosResumen()]);
  } catch (e) {
    unstable_rethrow(e);
    return <ErrorCarga recurso="los préstamos" detalle={(e as Error).message} />;
  }
  const activos = empleados.filter((e) => e.estado === "Activo").map((e) => ({ id: e.id, cedula: e.cedula, nombre: e.nombre }));
  return <PrestamosManager demo={modoDemo()} conceptos={conceptos} empleados={activos} />;
}
