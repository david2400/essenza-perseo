/** @format */

import type { Metadata } from "next";
import { unstable_rethrow } from "next/navigation";
import { ErrorCarga } from "@/modules/shared";
import { getEjecucion, type IEjecucion } from "@/server/domains/programacion/ejecucion";
import { EjecucionManager } from "@/modules/programacion/ejecucion";

export const metadata: Metadata = { title: "Programación vs ejecución" };

export default async function EjecucionPage() {
  let datos: IEjecucion[];
  try {
    datos = await getEjecucion();
  } catch (e) {
    unstable_rethrow(e);
    return <ErrorCarga recurso="la ejecución" detalle={(e as Error).message} />;
  }
  return <EjecucionManager initialData={datos} />;
}
