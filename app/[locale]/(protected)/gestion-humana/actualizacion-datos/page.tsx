/** @format */

import type { Metadata } from "next";
import { unstable_rethrow } from "next/navigation";
import { ErrorCarga } from "@/modules/shared";
import { modoDemo } from "@/server/lib/fuente-datos";
import { getActualizaciones, getEstudiosPendientes, type IActualizacion, type IEstudioPendiente } from "@/server/domains/gestion-humana/actualizaciones";
import { ActualizacionesManager } from "@/modules/gestion-humana/actualizacion-datos";

export const metadata: Metadata = { title: "Actualización de datos" };

export default async function ActualizacionDatosPage() {
  let solicitudes: IActualizacion[];
  let estudios: IEstudioPendiente[];
  try {
    [solicitudes, estudios] = await Promise.all([getActualizaciones(), getEstudiosPendientes()]);
  } catch (e) {
    unstable_rethrow(e);
    return <ErrorCarga recurso="las solicitudes" detalle={(e as Error).message} />;
  }
  return <ActualizacionesManager demo={modoDemo()} initialData={solicitudes} estudios={estudios} />;
}
