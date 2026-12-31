/** @format */

import type { Metadata } from "next";
import { unstable_rethrow } from "next/navigation";
import { ErrorCarga } from "@/modules/shared";
import { modoDemo } from "@/server/lib/fuente-datos";
import { getAsignacionesServicio, getServiciosOrganizacion, type IAsignacionServicio, type IServicioOrganizacion } from "@/server/domains/organizacion/servicios";
import { getEmpleadosResumen, type IEmpleadoResumen, recortarEmpleados, CAMPOS_BUSQUEDA } from "@/server/domains/gestion-humana/empleados";
import { ServiciosManager } from "@/modules/organizacion/servicios-clinica";

export const metadata: Metadata = { title: "Servicios de la organización" };

export default async function ServiciosClinicaPage() {
  let servicios: IServicioOrganizacion[];
  let asignaciones: IAsignacionServicio[];
  let empleados: IEmpleadoResumen[];
  try {
    [servicios, asignaciones, empleados] = await Promise.all([getServiciosOrganizacion(), getAsignacionesServicio(), getEmpleadosResumen()]);
  } catch (e) {
    unstable_rethrow(e);
    return <ErrorCarga recurso="los servicios de la organización" detalle={(e as Error).message} />;
  }
  return (
    <ServiciosManager
      demo={modoDemo()}
      servicios={servicios}
      initialData={asignaciones}
      empleados={recortarEmpleados(empleados.filter((e) => e.estado === "Activo"), CAMPOS_BUSQUEDA)}
    />
  );
}
