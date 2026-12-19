/** @format */

import type { Metadata } from "next";
import { modoDemo } from "@/server/lib/fuente-datos";
import { unstable_rethrow } from "next/navigation";
import { ErrorCarga } from "@/modules/shared";
import { getPeriodos, type IPeriodo } from "@/server/domains/nomina/periodos";
import { PeriodosManager } from "@/modules/nomina/periodos";

export const metadata: Metadata = { title: "Periodos de nómina" };

export default async function PeriodosPage() {
  let periodos: IPeriodo[];
  try {
    periodos = await getPeriodos();
  } catch (e) {
    unstable_rethrow(e);
    return <ErrorCarga recurso="los periodos de nómina" detalle={(e as Error).message} />;
  }
  return <PeriodosManager demo={modoDemo()} initialData={periodos} />;
}
