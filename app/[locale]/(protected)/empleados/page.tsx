/** @format */

import type { Metadata } from "next";
import { unstable_rethrow } from "next/navigation";
import { ErrorCarga } from "@/modules/shared";
import { getEmpleados, type IEmpleado } from "@/server/domains/gestion-humana/empleados";
import { getCatalogos, type ICatalogos } from "@/server/domains/catalogos";
import { EmpleadosManager } from "@/modules/gestion-humana/empleados";

export const metadata: Metadata = { title: "Empleados" };

export default async function EmpleadosPage() {
  let empleados: IEmpleado[];
  let catalogos: ICatalogos;
  try {
    [empleados, catalogos] = await Promise.all([getEmpleados(), getCatalogos()]);
  } catch (e) {
    unstable_rethrow(e);
    return <ErrorCarga recurso="los empleados" detalle={(e as Error).message} />;
  }
  return <EmpleadosManager initialData={empleados} catalogos={catalogos} />;
}
