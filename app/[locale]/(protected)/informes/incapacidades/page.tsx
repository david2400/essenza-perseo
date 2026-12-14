/** @format */

import type { Metadata } from "next";
import { unstable_rethrow } from "next/navigation";
import { ErrorCarga } from "@/modules/shared";
import { getInformeIncapacidades, type IInformeIncapacidades } from "@/server/domains/informes/incapacidades";
import { getIncapacidades, type IIncapacidad } from "@/server/domains/nomina/incapacidades";
import { InformeIncapacidadesManager } from "@/modules/informes/incapacidades";

export const metadata: Metadata = { title: "Informe de incapacidades" };

export default async function InformeIncapacidadesPage() {
  let datos: IInformeIncapacidades;
  let incapacidades: IIncapacidad[];
  try {
    [datos, incapacidades] = await Promise.all([getInformeIncapacidades(), getIncapacidades()]);
  } catch (e) {
    unstable_rethrow(e);
    return <ErrorCarga recurso="el informe de incapacidades" detalle={(e as Error).message} />;
  }
  return <InformeIncapacidadesManager datos={datos} incapacidades={incapacidades} />;
}
