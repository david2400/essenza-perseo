/** @format */

import type { Metadata } from "next";
import { unstable_rethrow } from "next/navigation";
import { ErrorCarga } from "@/modules/shared";
import { modoDemo } from "@/server/lib/fuente-datos";
import { getTiposCreditoEstudio, type ITipoCreditoEstudio } from "@/server/domains/nomina/creditos";
import { getEmpleadosResumen, type IEmpleadoResumen } from "@/server/domains/gestion-humana/empleados";
import { CreditosManager } from "@/modules/nomina/creditos-estudio";

export const metadata: Metadata = { title: "Créditos de estudio" };

export default async function CreditosEstudioPage() {
  let tipos: ITipoCreditoEstudio[];
  let empleados: IEmpleadoResumen[];
  try {
    [tipos, empleados] = await Promise.all([getTiposCreditoEstudio(), getEmpleadosResumen()]);
  } catch (e) {
    unstable_rethrow(e);
    return <ErrorCarga recurso="los créditos de estudio" detalle={(e as Error).message} />;
  }
  const activos = empleados.filter((e) => e.estado === "Activo").map((e) => ({ id: e.id, cedula: e.cedula, nombre: e.nombre }));
  return <CreditosManager demo={modoDemo()} tipos={tipos} empleados={activos} />;
}
