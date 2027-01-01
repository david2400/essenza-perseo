/** @format */

import type { Metadata } from "next";
import { modoDemo } from "@/server/lib/fuente-datos";
import { unstable_rethrow } from "next/navigation";
import { ErrorCarga } from "@/modules/shared";
import { getCatalogos, type ICatalogos } from "@/server/domains/catalogos";
import { getDepartamentos, type IUbicacion } from "@/server/domains/servicios/viaticos";
import { getEtnias, getPaises, getParentescos, getTiposDocumento, type IOpcion, type IPais } from "@/server/domains/gestion-humana/empleados";
import { FormAspirante } from "@/modules/gestion-humana/aspirantes";

export const metadata: Metadata = { title: "Registrar aspirante" };

export default async function NuevoAspirantePage() {
  let catalogos: ICatalogos;
  let departamentos: IUbicacion[];
  let paises: IPais[];
  let tiposDocumento: IOpcion[];
  let parentescos: IOpcion[];
  let etnias: IOpcion[];
  try {
    [catalogos, departamentos, paises, tiposDocumento, parentescos, etnias] = await Promise.all([getCatalogos(), getDepartamentos(), getPaises(), getTiposDocumento(), getParentescos(), getEtnias()]);
  } catch (e) {
    unstable_rethrow(e);
    return <ErrorCarga recurso="los catálogos" detalle={(e as Error).message} />;
  }
  return <FormAspirante demo={modoDemo()} catalogos={catalogos} departamentos={departamentos} paises={paises} tiposDocumento={tiposDocumento} parentescos={parentescos} etnias={etnias} />;
}
