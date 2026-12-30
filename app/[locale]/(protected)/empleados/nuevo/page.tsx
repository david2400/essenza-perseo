/** @format */

import type { Metadata } from "next";
import { modoDemo } from "@/server/lib/fuente-datos";
import { unstable_rethrow } from "next/navigation";
import { ErrorCarga } from "@/modules/shared";
import { getCatalogos, type ICatalogos } from "@/server/domains/catalogos";
import { getDepartamentos, type IUbicacion } from "@/server/domains/servicios/viaticos";
import { getListasIdentidad, type IListasIdentidad } from "@/server/domains/gestion-humana/empleados";
import { FormEmpleado } from "@/modules/gestion-humana/empleados";

export const metadata: Metadata = { title: "Nuevo empleado" };

export default async function NuevoEmpleadoPage() {
  let catalogos: ICatalogos;
  let departamentos: IUbicacion[];
  let listas: IListasIdentidad;
  try {
    [catalogos, departamentos, listas] = await Promise.all([getCatalogos(), getDepartamentos(), getListasIdentidad()]);
  } catch (e) {
    unstable_rethrow(e);
    return <ErrorCarga recurso="los catálogos" detalle={(e as Error).message} />;
  }
  return <FormEmpleado demo={modoDemo()} catalogos={catalogos} departamentos={departamentos} listas={listas} />;
}
