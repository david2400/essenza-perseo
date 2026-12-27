import { recortarEmpleados, CAMPOS_BUSQUEDA } from "@/server/domains/gestion-humana/empleados";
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
  novedadesMenuRepository,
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
  let centrosNovedad: string[];
  try {
    // Los centros de novedades son una pestaña aparte: si su endpoint falla, el resto de la pantalla sigue.
    [centros, empleados, entregasHoy, parametros, centrosNovedad] = await Promise.all([
      getCentrosMenu(),
      getEmpleadosMenu(),
      getEntregasHoyMenu(),
      getParametrosContablesMenu(),
      novedadesMenuRepository.centros().catch(() => [] as string[]),
    ]);
  } catch (e) {
    unstable_rethrow(e);
    return <ErrorCarga recurso="el vale menú" detalle={(e as Error).message} />;
  }
  return <ValeMenuManager demo={modoDemo()} centros={centros} empleados={recortarEmpleados(empleados, CAMPOS_BUSQUEDA)} entregasHoy={entregasHoy} parametros={parametros} centrosNovedad={centrosNovedad} />;
}
