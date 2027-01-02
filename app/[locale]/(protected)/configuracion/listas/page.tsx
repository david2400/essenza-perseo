/** @format */

import type { Metadata } from "next";
import { unstable_rethrow } from "next/navigation";
import { ErrorCarga } from "@/modules/shared";
import { modoDemo } from "@/server/lib/fuente-datos";
import { getListasEmpresa, type IListasEmpresa } from "@/server/domains/configuracion/listas";
import { ListasManager } from "@/modules/configuracion/listas";

export const metadata: Metadata = { title: "Unidades, cargos, contratos y jornadas" };

export default async function ListasPage() {
  let datos: IListasEmpresa;
  try {
    datos = await getListasEmpresa();
  } catch (e) {
    unstable_rethrow(e);
    return <ErrorCarga recurso='las listas de la empresa' detalle={(e as Error).message} />;
  }
  return <ListasManager demo={modoDemo()} inicial={datos} />;
}
