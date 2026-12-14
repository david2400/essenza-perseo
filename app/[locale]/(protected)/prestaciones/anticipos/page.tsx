/** @format */

import type { Metadata } from "next";
import { unstable_rethrow } from "next/navigation";
import { ErrorCarga } from "@/modules/shared";
import { getAnticipos, type IAnticipo } from "@/server/domains/prestaciones/anticipos";
import { getEmpleados, type IEmpleado } from "@/server/domains/gestion-humana/empleados";
import { AnticiposManager } from "@/modules/prestaciones/anticipos";

export const metadata: Metadata = { title: "Anticipos de cesantías" };

export default async function AnticiposPage() {
  let anticipos: IAnticipo[];
  let empleados: IEmpleado[];
  try {
    [anticipos, empleados] = await Promise.all([getAnticipos(), getEmpleados()]);
  } catch (e) {
    unstable_rethrow(e);
    return <ErrorCarga recurso="los anticipos" detalle={(e as Error).message} />;
  }
  return <AnticiposManager initialData={anticipos} empleados={empleados.filter((e) => e.estado === "Activo")} />;
}
