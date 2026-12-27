/** @format */

import type { Metadata } from "next";
import { unstable_rethrow } from "next/navigation";
import { ErrorCarga } from "@/modules/shared";
import { modoDemo } from "@/server/lib/fuente-datos";
import { getParametrosRetencion, getRangosRetencion, type IParametrosRetencion, type IRangoRetencion } from "@/server/domains/retencion/parametros";
import { ParametrosRetencionManager } from "@/modules/retencion/parametros";

export const metadata: Metadata = { title: "Parámetros de retención" };

export default async function ParametrosRetencionPage() {
  let parametros: IParametrosRetencion[];
  let rangos: IRangoRetencion[];
  try {
    [parametros, rangos] = await Promise.all([getParametrosRetencion(), getRangosRetencion()]);
  } catch (e) {
    unstable_rethrow(e);
    return <ErrorCarga recurso="los parámetros de retención" detalle={(e as Error).message} />;
  }
  return <ParametrosRetencionManager demo={modoDemo()} parametros={parametros} rangos={rangos} />;
}
