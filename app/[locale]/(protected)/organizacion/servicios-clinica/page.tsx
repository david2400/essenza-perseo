/** @format */

import type { Metadata } from "next";
import { unstable_rethrow } from "next/navigation";
import { ErrorCarga } from "@/modules/shared";
import { getRegistros, type Registro } from "@/server/domains/tablas/registros";
import { getAsignacionesServicio, type IAsignacionServicio } from "@/server/domains/organizacion/servicios";
import { getEmpleadosResumen, type IEmpleadoResumen, recortarEmpleados, CAMPOS_BUSQUEDA } from "@/server/domains/gestion-humana/empleados";
import { ServiciosManager } from "@/modules/organizacion/servicios-clinica";

export const metadata: Metadata = { title: "Servicios clínica" };

export default async function ServiciosClinicaPage() {
  let servicios: Registro[];
  let asignaciones: IAsignacionServicio[];
  let empleados: IEmpleadoResumen[];
  try {
    [servicios, asignaciones, empleados] = await Promise.all([getRegistros("servicios"), getAsignacionesServicio(), getEmpleadosResumen()]);
  } catch (e) {
    unstable_rethrow(e);
    return <ErrorCarga recurso="los servicios de la clínica" detalle={(e as Error).message} />;
  }
  return <ServiciosManager servicios={servicios} initialData={asignaciones} empleados={recortarEmpleados(empleados.filter((e) => e.estado === "Activo"), CAMPOS_BUSQUEDA)} />;
}
