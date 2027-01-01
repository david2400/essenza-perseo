/** @format */

import type { Metadata } from "next";
import { modoDemo } from "@/server/lib/fuente-datos";
import { noEncontrado } from "@/server/lib/no-encontrado";
import { notFound, unstable_rethrow } from "next/navigation";
import { ErrorCarga } from "@/modules/shared";
import { getAspiranteById, type IAspirante } from "@/server/domains/gestion-humana/aspirantes";
import { getCatalogos, type ICatalogos } from "@/server/domains/catalogos";
import { getDepartamentos, type IUbicacion } from "@/server/domains/servicios/viaticos";
import { getEtnias, getPaises, getParentescos, getTiposDocumento, type IOpcion, type IPais } from "@/server/domains/gestion-humana/empleados";
import { FormAspirante } from "@/modules/gestion-humana/aspirantes";

export const metadata: Metadata = { title: "Aspirante" };

export default async function AspirantePage({ params }: { params: Promise<{ id: string }> }) {
  const id = Number((await params).id);
  if (!Number.isInteger(id) || id <= 0) notFound();
  let aspirante: IAspirante;
  let catalogos: ICatalogos;
  let departamentos: IUbicacion[];
  let paises: IPais[];
  let tiposDocumento: IOpcion[];
  let parentescos: IOpcion[];
  let etnias: IOpcion[];
  try {
    [aspirante, catalogos, departamentos, paises, tiposDocumento, parentescos, etnias] = await Promise.all([getAspiranteById(id).catch(noEncontrado), getCatalogos(), getDepartamentos(), getPaises(), getTiposDocumento(), getParentescos(), getEtnias()]);
  } catch (e) {
    unstable_rethrow(e);
    return <ErrorCarga recurso="el aspirante" detalle={(e as Error).message} />;
  }
  return <FormAspirante demo={modoDemo()} aspirante={aspirante} catalogos={catalogos} departamentos={departamentos} paises={paises} tiposDocumento={tiposDocumento} parentescos={parentescos} etnias={etnias} />;
}
