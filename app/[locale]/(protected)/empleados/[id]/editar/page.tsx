/** @format */

import type { Metadata } from "next";
import { modoDemo } from "@/server/lib/fuente-datos";
import { notFound, unstable_rethrow } from "next/navigation";
import { getEmpleadoById, type IEmpleado } from "@/server/domains/gestion-humana/empleados";
import { getCatalogos, type ICatalogos } from "@/server/domains/catalogos";
import { FormEmpleado } from "@/modules/gestion-humana/empleados";
import { ErrorCarga } from "@/modules/shared";

export const metadata: Metadata = { title: "Editar empleado" };

export default async function EditarEmpleadoPage({ params }: { params: Promise<{ id: string }> }) {
  const empleadoId = Number((await params).id);
  if (!Number.isInteger(empleadoId) || empleadoId <= 0) notFound();
  let empleado: IEmpleado;
  let catalogos: ICatalogos;
  try {
    [empleado, catalogos] = await Promise.all([getEmpleadoById(empleadoId), getCatalogos()]);
  } catch (e) {
    unstable_rethrow(e);
    return <ErrorCarga recurso="el empleado" detalle={(e as Error).message} />;
  }
  return <FormEmpleado demo={modoDemo()} empleado={empleado} catalogos={catalogos} />;
}
