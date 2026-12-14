/** @format */

import type { Metadata } from "next";
import { unstable_rethrow } from "next/navigation";
import { ErrorCarga } from "@/modules/shared";
import { getIncapacidades, type IIncapacidad } from "@/server/domains/nomina/incapacidades";
import { IncapacidadesManager } from "@/modules/nomina/incapacidades";

export const metadata: Metadata = { title: "Cartera de incapacidades" };

export default async function IncapacidadesPage() {
  let incapacidades: IIncapacidad[];
  try {
    incapacidades = await getIncapacidades();
  } catch (e) {
    unstable_rethrow(e);
    return <ErrorCarga recurso="la cartera de incapacidades" detalle={(e as Error).message} />;
  }
  return <IncapacidadesManager initialData={incapacidades} />;
}
