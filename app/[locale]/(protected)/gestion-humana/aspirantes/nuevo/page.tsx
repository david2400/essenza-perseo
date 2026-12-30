/** @format */

import type { Metadata } from "next";
import { modoDemo } from "@/server/lib/fuente-datos";
import { unstable_rethrow } from "next/navigation";
import { ErrorCarga } from "@/modules/shared";
import { getCatalogos, type ICatalogos } from "@/server/domains/catalogos";
import { getDepartamentos, type IUbicacion } from "@/server/domains/servicios/viaticos";
import { getTiposDocumento, type IOpcion } from "@/server/domains/gestion-humana/empleados";
import { FormAspirante } from "@/modules/gestion-humana/aspirantes";

export const metadata: Metadata = { title: "Registrar aspirante" };

export default async function NuevoAspirantePage() {
  let catalogos: ICatalogos;
  let departamentos: IUbicacion[];
  let tiposDocumento: IOpcion[];
  try {
    [catalogos, departamentos, tiposDocumento] = await Promise.all([getCatalogos(), getDepartamentos(), getTiposDocumento()]);
  } catch (e) {
    unstable_rethrow(e);
    return <ErrorCarga recurso="los catálogos" detalle={(e as Error).message} />;
  }
  return <FormAspirante demo={modoDemo()} catalogos={catalogos} departamentos={departamentos} tiposDocumento={tiposDocumento} />;
}
