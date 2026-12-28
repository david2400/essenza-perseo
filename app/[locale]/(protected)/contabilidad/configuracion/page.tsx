/** @format */

import type { Metadata } from "next";
import { unstable_rethrow } from "next/navigation";
import { ErrorCarga } from "@/modules/shared";
import { modoDemo } from "@/server/lib/fuente-datos";
import { getRegistrosVarios, registrosEsDemo, type Registro } from "@/server/domains/tablas/registros";
import { getCentrosContables, getConceptosContables, getDistribuciones, getGruposConceptos } from "@/server/domains/contabilidad/catalogos";
import { getEmpleadosResumen, recortarEmpleados, CAMPOS_BUSQUEDA } from "@/server/domains/gestion-humana/empleados";
import { ConfiguracionContableManager, type ICatalogosContables } from "@/modules/contabilidad/configuracion";

export const metadata: Metadata = { title: "Configuración contable" };

export default async function ConfiguracionContablePage() {
  let datos: Record<"puc" | "conceptos" | "centros", Registro[]>;
  let catalogos: ICatalogosContables;
  try {
    const [d, grupos, distribuciones, conceptos, centros, empleados] = await Promise.all([
      getRegistrosVarios(["puc", "conceptos", "centros"] as const),
      getGruposConceptos(),
      getDistribuciones(),
      getConceptosContables(),
      getCentrosContables(),
      getEmpleadosResumen(),
    ]);
    datos = d;
    catalogos = { grupos, distribuciones, conceptos, centros, empleados: recortarEmpleados(empleados, CAMPOS_BUSQUEDA) };
  } catch (e) {
    unstable_rethrow(e);
    return <ErrorCarga recurso="la configuración contable" detalle={(e as Error).message} />;
  }
  return <ConfiguracionContableManager datos={datos} catalogos={catalogos} demo={modoDemo() || registrosEsDemo(["puc", "conceptos", "centros"])} />;
}
