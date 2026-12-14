/** @format */

import type { Metadata } from "next";
import { unstable_rethrow } from "next/navigation";
import { ErrorCarga } from "@/modules/shared";
import { getCreditosEstudio, type ICreditoEstudio } from "@/server/domains/nomina/creditos";
import { getEmpleados, type IEmpleado } from "@/server/domains/gestion-humana/empleados";
import { CreditosManager } from "@/modules/nomina/creditos-estudio";

export const metadata: Metadata = { title: "Créditos de estudio" };

export default async function CreditosEstudioPage() {
  let creditos: ICreditoEstudio[];
  let empleados: IEmpleado[];
  try {
    [creditos, empleados] = await Promise.all([getCreditosEstudio(), getEmpleados()]);
  } catch (e) {
    unstable_rethrow(e);
    return <ErrorCarga recurso="los créditos de estudio" detalle={(e as Error).message} />;
  }
  return <CreditosManager initialData={creditos} empleados={empleados.filter((e) => e.estado === "Activo")} />;
}
