/** @format */

import type { Metadata } from "next";
import { unstable_rethrow } from "next/navigation";
import { ErrorCarga } from "@/modules/shared";
import { getParametrosViaticos, getSolicitudesViaticos, type IParametroViatico, type ISolicitudViatico } from "@/server/domains/servicios/viaticos";
import { getEmpleados, type IEmpleado } from "@/server/domains/gestion-humana/empleados";
import { ViaticosManager } from "@/modules/servicios/viaticos";

export const metadata: Metadata = { title: "Solicitud de viáticos" };

export default async function ViaticosPage() {
  let solicitudes: ISolicitudViatico[];
  let parametros: IParametroViatico[];
  let empleados: IEmpleado[];
  try {
    [solicitudes, parametros, empleados] = await Promise.all([getSolicitudesViaticos(), getParametrosViaticos(), getEmpleados()]);
  } catch (e) {
    unstable_rethrow(e);
    return <ErrorCarga recurso="las solicitudes de viáticos" detalle={(e as Error).message} />;
  }
  return <ViaticosManager initialData={solicitudes} parametros={parametros} empleados={empleados.filter((e) => e.estado === "Activo")} />;
}
