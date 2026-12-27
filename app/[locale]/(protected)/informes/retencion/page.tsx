/** @format */

import type { Metadata } from "next";
import { unstable_rethrow } from "next/navigation";
import { ErrorCarga } from "@/modules/shared";
import { getEmpleadosResumen, type IEmpleadoResumen, recortarEmpleados, CAMPOS_BUSQUEDA } from "@/server/domains/gestion-humana/empleados";
import { CertificadoRetencionManager } from "@/modules/informes/retencion";

export const metadata: Metadata = { title: "Retención y certificados" };

export default async function CertificadoRetencionPage() {
  let empleados: IEmpleadoResumen[];
  try {
    empleados = await getEmpleadosResumen();
  } catch (e) {
    unstable_rethrow(e);
    return <ErrorCarga recurso="los empleados" detalle={(e as Error).message} />;
  }
  return <CertificadoRetencionManager empleados={recortarEmpleados(empleados, CAMPOS_BUSQUEDA)} />;
}
