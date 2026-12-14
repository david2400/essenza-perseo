/** @format */

import type { Metadata } from "next";
import { unstable_rethrow } from "next/navigation";
import { ErrorCarga } from "@/modules/shared";
import { getActualizaciones, type IActualizacion } from "@/server/domains/gestion-humana/actualizaciones";
import { ActualizacionesManager } from "@/modules/gestion-humana/actualizacion-datos";

export const metadata: Metadata = { title: "Actualización de datos" };

export default async function ActualizacionDatosPage() {
  let solicitudes: IActualizacion[];
  try {
    solicitudes = await getActualizaciones();
  } catch (e) {
    unstable_rethrow(e);
    return <ErrorCarga recurso="las solicitudes" detalle={(e as Error).message} />;
  }
  return <ActualizacionesManager initialData={solicitudes} />;
}
