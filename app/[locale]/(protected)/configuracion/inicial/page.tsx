/** @format */

import type { Metadata } from "next";
import { unstable_rethrow } from "next/navigation";
import { ErrorCarga } from "@/modules/shared";
import { modoDemo } from "@/server/lib/fuente-datos";
import { getEmpresasOrigen, getEstadoInicial, type IEmpresaOrigen, type IEstadoInicial } from "@/server/domains/configuracion/inicial";
import { InicialManager } from "@/modules/configuracion/inicial";

export const metadata: Metadata = { title: "Configuración inicial" };

export default async function ConfiguracionInicialPage() {
  let estado: IEstadoInicial;
  try {
    estado = await getEstadoInicial();
  } catch (e) {
    unstable_rethrow(e);
    return <ErrorCarga recurso='la configuración de la empresa' detalle={(e as Error).message} />;
  }
  // Sin la lista de empresas se puede seguir con la plantilla.
  let empresas: IEmpresaOrigen[] | null = null;
  try {
    empresas = await getEmpresasOrigen();
  } catch (e) {
    unstable_rethrow(e);
  }
  return <InicialManager demo={modoDemo()} inicial={estado} empresas={empresas} />;
}
