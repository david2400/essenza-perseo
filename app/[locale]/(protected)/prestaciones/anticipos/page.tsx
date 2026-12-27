/** @format */

import type { Metadata } from "next";
import { unstable_rethrow } from "next/navigation";
import { ErrorCarga } from "@/modules/shared";
import { modoDemo } from "@/server/lib/fuente-datos";
import { getMotivosAnticipo, type IMotivoAnticipo } from "@/server/domains/prestaciones/anticipos";
import { getEmpleadosResumen, type IEmpleadoResumen } from "@/server/domains/gestion-humana/empleados";
import { AnticiposManager } from "@/modules/prestaciones/anticipos";

export const metadata: Metadata = { title: "Anticipos de cesantías" };

export default async function AnticiposPage() {
  let motivos: IMotivoAnticipo[];
  let empleados: IEmpleadoResumen[];
  try {
    [motivos, empleados] = await Promise.all([getMotivosAnticipo(), getEmpleadosResumen()]);
  } catch (e) {
    unstable_rethrow(e);
    return <ErrorCarga recurso="los anticipos de cesantías" detalle={(e as Error).message} />;
  }
  const activos = empleados.filter((e) => e.estado === "Activo").map((e) => ({ id: e.id, cedula: e.cedula, nombre: e.nombre }));
  return <AnticiposManager demo={modoDemo()} motivos={motivos} empleados={activos} />;
}
