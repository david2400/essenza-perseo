/** @format */

import type { Metadata } from "next";
import { unstable_rethrow } from "next/navigation";
import { ErrorCarga } from "@/modules/shared";
import { modoDemo } from "@/server/lib/fuente-datos";
import { getDepartamentos, getSolicitudesViaticos, type IResumenViatico, type IUbicacion } from "@/server/domains/servicios/viaticos";
import { getEmpleadosResumen, recortarEmpleados, CAMPOS_BUSQUEDA } from "@/server/domains/gestion-humana/empleados";
import { ViaticosManager, type EmpleadoViatico } from "@/modules/servicios/viaticos";

export const metadata: Metadata = { title: "Solicitud de viáticos" };

export default async function ViaticosPage() {
  let solicitudes: IResumenViatico[];
  let empleados: EmpleadoViatico[];
  let departamentos: IUbicacion[];
  try {
    const [s, e, d] = await Promise.all([getSolicitudesViaticos("T"), getEmpleadosResumen(), getDepartamentos()]);
    [solicitudes, departamentos] = [s, d];
    empleados = e.filter((x) => x.estado === "Activo").map((x) => ({ id: x.id, cedula: x.cedula, nombre: x.nombre }));
  } catch (e) {
    unstable_rethrow(e);
    return <ErrorCarga recurso="las solicitudes de viáticos" detalle={(e as Error).message} />;
  }
  return <ViaticosManager demo={modoDemo()} inicial={solicitudes} empleados={recortarEmpleados(empleados, CAMPOS_BUSQUEDA)} departamentos={departamentos} />;
}
