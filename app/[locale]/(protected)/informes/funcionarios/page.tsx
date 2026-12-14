/** @format */

import type { Metadata } from "next";
import { unstable_rethrow } from "next/navigation";
import { ErrorCarga } from "@/modules/shared";
import { getEstadisticaFuncionarios, type IEstadisticaFuncionarios } from "@/server/domains/informes/funcionarios";
import { EstadisticaFuncionariosManager } from "@/modules/informes/funcionarios";

export const metadata: Metadata = { title: "Estadística de funcionarios" };

export default async function EstadisticaFuncionariosPage() {
  let datos: IEstadisticaFuncionarios;
  try {
    datos = await getEstadisticaFuncionarios();
  } catch (e) {
    unstable_rethrow(e);
    return <ErrorCarga recurso="la estadística de funcionarios" detalle={(e as Error).message} />;
  }
  return <EstadisticaFuncionariosManager datos={datos} />;
}
