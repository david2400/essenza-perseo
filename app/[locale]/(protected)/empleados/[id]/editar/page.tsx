/** @format */

import type { Metadata } from "next";
import { modoDemo } from "@/server/lib/fuente-datos";
import { noEncontrado } from "@/server/lib/no-encontrado";
import { notFound, unstable_rethrow } from "next/navigation";
import { getCapacidadCredito, getEmpleadoById, getFotoEmpleado, getListasIdentidad, getPaises, type IEmpleado, type IFotoEmpleado, type IListasIdentidad, type IPais } from "@/server/domains/gestion-humana/empleados";
import { getCatalogos, type ICatalogos } from "@/server/domains/catalogos";
import { getDepartamentos, type IUbicacion } from "@/server/domains/servicios/viaticos";
import { FormEmpleado } from "@/modules/gestion-humana/empleados";
import { ErrorCarga } from "@/modules/shared";

export const metadata: Metadata = { title: "Editar empleado" };

export default async function EditarEmpleadoPage({ params }: { params: Promise<{ id: string }> }) {
  const empleadoId = Number((await params).id);
  if (!Number.isInteger(empleadoId) || empleadoId <= 0) notFound();
  let empleado: IEmpleado;
  let catalogos: ICatalogos;
  let departamentos: IUbicacion[];
  let capacidad: number | null;
  let foto: IFotoEmpleado;
  let listas: IListasIdentidad;
  let paises: IPais[];
  try {
    [empleado, catalogos, departamentos, capacidad, foto, listas, paises] = await Promise.all([getEmpleadoById(empleadoId).catch(noEncontrado), getCatalogos(), getDepartamentos(), getCapacidadCredito(empleadoId), getFotoEmpleado(empleadoId), getListasIdentidad(), getPaises()]);
  } catch (e) {
    unstable_rethrow(e);
    return <ErrorCarga recurso="el empleado" detalle={(e as Error).message} />;
  }
  return <FormEmpleado demo={modoDemo()} empleado={empleado} catalogos={catalogos} departamentos={departamentos} paises={paises} listas={listas} capacidad={capacidad} foto={foto} />;
}
