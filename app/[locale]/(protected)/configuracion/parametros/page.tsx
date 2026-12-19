/** @format */

import type { Metadata } from "next";
import { modoDemo } from "@/server/lib/fuente-datos";
import { unstable_rethrow } from "next/navigation";
import { ErrorCarga } from "@/modules/shared";
import { getParametrosNomina, type IParametrosAnio } from "@/server/domains/configuracion/parametros";
import { ParametrosManager } from "@/modules/configuracion/parametros";

export const metadata: Metadata = { title: "Parámetros de nómina" };

export default async function ParametrosNominaPage() {
  let anios: IParametrosAnio[];
  try {
    anios = await getParametrosNomina();
  } catch (e) {
    unstable_rethrow(e);
    return <ErrorCarga recurso="los parámetros" detalle={(e as Error).message} />;
  }
  return <ParametrosManager demo={modoDemo()} initialData={anios} />;
}
