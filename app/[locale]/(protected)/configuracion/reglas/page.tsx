/** @format */

import type { Metadata } from "next";
import { unstable_rethrow } from "next/navigation";
import { hoyColombia } from "@/components/perseo/formato";
import { ErrorCarga } from "@/modules/shared";
import { modoDemo } from "@/server/lib/fuente-datos";
import { getReglasEmpresa, type IReglasEmpresa } from "@/server/domains/configuracion/reglas";
import { ReglasManager } from "@/modules/configuracion/reglas";

export const metadata: Metadata = { title: "Reglas de la empresa" };

export default async function ReglasEmpresaPage() {
  let reglas: IReglasEmpresa;
  try {
    reglas = await getReglasEmpresa(hoyColombia().slice(0, 7));
  } catch (e) {
    unstable_rethrow(e);
    return <ErrorCarga recurso='las reglas de la empresa' detalle={(e as Error).message} />;
  }
  return <ReglasManager demo={modoDemo()} inicial={reglas} />;
}
