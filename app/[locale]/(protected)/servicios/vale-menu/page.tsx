/** @format */

import type { Metadata } from "next";
import { unstable_rethrow } from "next/navigation";
import { ErrorCarga } from "@/modules/shared";
import { modoDemo } from "@/server/lib/fuente-datos";
import {
  getCentrosMenu,
  getEmpleadosMenu,
  getEntregasHoyMenu,
  getParametrosContablesMenu,
  type ICentroMenu,
  type IEmpleadoMenu,
  type IParametroContableMenu,
  type IValeMenu,
} from "@/server/domains/servicios/vale-menu";
import { ValeMenuManager } from "@/modules/servicios/vale-menu";

export const metadata: Metadata = { title: "Vale menú" };

export default async function ValeMenuPage() {
  let centros: ICentroMenu[];
  let empleados: IEmpleadoMenu[];
  let entregasHoy: IValeMenu[];
  let parametros: IParametroContableMenu[];
  try {
    [centros, empleados, entregasHoy, parametros] = await Promise.all([getCentrosMenu(), getEmpleadosMenu(), getEntregasHoyMenu(), getParametrosContablesMenu()]);
  } catch (e) {
    unstable_rethrow(e);
    return <ErrorCarga recurso="el vale menú" detalle={(e as Error).message} />;
  }
  return <ValeMenuManager demo={modoDemo()} centros={centros} empleados={empleados} entregasHoy={entregasHoy} parametros={parametros} />;
}
