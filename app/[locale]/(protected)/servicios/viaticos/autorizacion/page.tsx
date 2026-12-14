/** @format */

import type { Metadata } from "next";
import { unstable_rethrow } from "next/navigation";
import { ErrorCarga } from "@/modules/shared";
import { getParametrosViaticos, getSolicitudesViaticos, type IParametroViatico, type ISolicitudViatico } from "@/server/domains/servicios/viaticos";
import { AutorizacionViaticosManager } from "@/modules/servicios/viaticos";

export const metadata: Metadata = { title: "Autorización de viáticos" };

export default async function AutorizacionViaticosPage() {
  let solicitudes: ISolicitudViatico[];
  let parametros: IParametroViatico[];
  try {
    [solicitudes, parametros] = await Promise.all([getSolicitudesViaticos(), getParametrosViaticos()]);
  } catch (e) {
    unstable_rethrow(e);
    return <ErrorCarga recurso="las solicitudes de viáticos" detalle={(e as Error).message} />;
  }
  return <AutorizacionViaticosManager initialData={solicitudes} parametros={parametros} />;
}
