/** @format */

import type { Metadata } from "next";
import { unstable_rethrow } from "next/navigation";
import { ErrorCarga } from "@/modules/shared";
import { getRegistrosVarios, registrosEsDemo, type Registro } from "@/server/domains/tablas/registros";
import { CAMPOS_BUSQUEDA, getEmpleadosResumen, recortarEmpleados } from "@/server/domains/gestion-humana/empleados";
import { EstructuraManager } from "@/modules/organizacion/estructura";

export const metadata: Metadata = { title: "Estructura organizacional" };

export default async function EstructuraPage() {
  let datos: Record<"unidades" | "areas" | "cargos", Registro[]>;
  // Los empleados solo dan nombre a jefes y coordinadores: si fallan, la pantalla abre igual y muestra el número.
  const empleados = getEmpleadosResumen()
    .then((xs) => recortarEmpleados(xs, CAMPOS_BUSQUEDA))
    .catch(() => []);
  try {
    datos = await getRegistrosVarios(["unidades", "areas", "cargos"] as const);
  } catch (e) {
    unstable_rethrow(e);
    return <ErrorCarga recurso="la estructura organizacional" detalle={(e as Error).message} />;
  }
  return <EstructuraManager datos={datos} empleados={await empleados} demo={registrosEsDemo(["unidades", "areas", "cargos"])} />;
}
