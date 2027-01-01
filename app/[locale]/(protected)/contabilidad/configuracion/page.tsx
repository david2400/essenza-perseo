/** @format */

import type { Metadata } from "next";
import { unstable_rethrow } from "next/navigation";
import { ErrorCarga } from "@/modules/shared";
import { modoDemo } from "@/server/lib/fuente-datos";
import { getCentrosContables, getConceptosContables, getDistribuciones, getFilasPlan, getGruposConceptos, getPlanesCuentas } from "@/server/domains/contabilidad/catalogos";
import { getEmpleadosResumen, recortarEmpleados, CAMPOS_BUSQUEDA } from "@/server/domains/gestion-humana/empleados";
import { ConfiguracionContableManager, type ICatalogosContables } from "@/modules/contabilidad/configuracion";

export const metadata: Metadata = { title: "Configuración contable" };

export default async function ConfiguracionContablePage() {
  let catalogos: ICatalogosContables;
  try {
    const [planes, filasPlan, grupos, distribuciones, conceptos, centros, empleados] = await Promise.all([
      getPlanesCuentas(),
      getFilasPlan(),
      getGruposConceptos(),
      getDistribuciones(),
      getConceptosContables(),
      getCentrosContables(),
      getEmpleadosResumen(),
    ]);
    catalogos = { planes, filasPlan, grupos, distribuciones, conceptos, centros, empleados: recortarEmpleados(empleados, CAMPOS_BUSQUEDA) };
  } catch (e) {
    unstable_rethrow(e);
    return <ErrorCarga recurso="la configuración contable" detalle={(e as Error).message} />;
  }
  return <ConfiguracionContableManager catalogos={catalogos} demo={modoDemo()} />;
}
