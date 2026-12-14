/** @format */

import type { Metadata } from "next";
import { unstable_rethrow } from "next/navigation";
import { ErrorCarga } from "@/modules/shared";
import { getDeduccionesRetencion, type IDeduccionFuncionario } from "@/server/domains/retencion/deducciones";
import { DeduccionesManager } from "@/modules/retencion/deducciones";

export const metadata: Metadata = { title: "Deducciones y rentas exentas" };

export default async function DeduccionesPage() {
  let deducciones: IDeduccionFuncionario[];
  try {
    deducciones = await getDeduccionesRetencion();
  } catch (e) {
    unstable_rethrow(e);
    return <ErrorCarga recurso="las deducciones" detalle={(e as Error).message} />;
  }
  return <DeduccionesManager initialData={deducciones} />;
}
