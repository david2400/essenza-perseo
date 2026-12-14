/** @format */

import type { Metadata } from "next";
import { unstable_rethrow } from "next/navigation";
import { ErrorCarga } from "@/modules/shared";
import { getEmpleados, type IEmpleado } from "@/server/domains/gestion-humana/empleados";
import { CertificadoRetencionManager } from "@/modules/informes/retencion";

export const metadata: Metadata = { title: "Retención y certificados" };

export default async function CertificadoRetencionPage() {
  let empleados: IEmpleado[];
  try {
    empleados = await getEmpleados();
  } catch (e) {
    unstable_rethrow(e);
    return <ErrorCarga recurso="los empleados" detalle={(e as Error).message} />;
  }
  return <CertificadoRetencionManager empleados={empleados} />;
}
