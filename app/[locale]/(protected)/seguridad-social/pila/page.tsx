/** @format */

import type { Metadata } from "next";
import { unstable_rethrow } from "next/navigation";
import { ErrorCarga } from "@/modules/shared";
import { getResumenPila, type IResumenPila } from "@/server/domains/seguridad-social/pila";
import { PilaManager } from "@/modules/seguridad-social/pila";

export const metadata: Metadata = { title: "Aportes PILA" };

export default async function PilaPage() {
  let resumen: IResumenPila;
  try {
    resumen = await getResumenPila(2026, 12, "E");
  } catch (e) {
    unstable_rethrow(e);
    return <ErrorCarga recurso="los aportes PILA" detalle={(e as Error).message} />;
  }
  return <PilaManager inicial={resumen} />;
}
