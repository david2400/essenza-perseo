/** @format */

import type { Metadata } from "next";
import { unstable_rethrow } from "next/navigation";
import { ErrorCarga } from "@/modules/shared";
import { modoDemo } from "@/server/lib/fuente-datos";
import { getDepartamentos, getParametrosViaticos, getSolicitudesViaticos, type IParametroViatico, type IResumenViatico, type IUbicacion } from "@/server/domains/servicios/viaticos";
import { AutorizacionViaticosManager } from "@/modules/servicios/viaticos";

export const metadata: Metadata = { title: "Autorización de viáticos" };

export default async function AutorizacionViaticosPage() {
  let pendientes: IResumenViatico[];
  let parametros: IParametroViatico[];
  let departamentos: IUbicacion[];
  try {
    [pendientes, parametros, departamentos] = await Promise.all([getSolicitudesViaticos("P"), getParametrosViaticos(), getDepartamentos()]);
  } catch (e) {
    unstable_rethrow(e);
    return <ErrorCarga recurso="las solicitudes de viáticos" detalle={(e as Error).message} />;
  }
  return <AutorizacionViaticosManager demo={modoDemo()} inicial={pendientes} parametros={parametros} departamentos={departamentos} />;
}
