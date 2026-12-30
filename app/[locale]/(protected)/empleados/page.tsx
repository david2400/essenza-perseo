/** @format */

import type { Metadata } from "next";
import { modoDemo } from "@/server/lib/fuente-datos";
import { unstable_rethrow } from "next/navigation";
import { hoyColombia } from "@/components/perseo/formato";
import { ErrorCarga } from "@/modules/shared";
import { getEmpleados, type IEmpleado } from "@/server/domains/gestion-humana/empleados";
import { getCatalogos, type ICatalogos } from "@/server/domains/catalogos";
import { EmpleadosManager } from "@/modules/gestion-humana/empleados";

export const metadata: Metadata = { title: "Empleados" };

const FILTROS = ["estado", "unidad", "area", "centro", "tipo"] as const;

export default async function EmpleadosPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  // Los filtros viven en la dirección para que sobrevivan a una recarga o al botón Atrás.
  const q = await searchParams;
  const filtros = Object.fromEntries(FILTROS.flatMap((k) => (typeof q[k] === "string" ? [[k, q[k]]] : [])));
  let empleados: IEmpleado[];
  let catalogos: ICatalogos;
  try {
    [empleados, catalogos] = await Promise.all([getEmpleados(), getCatalogos()]);
  } catch (e) {
    unstable_rethrow(e);
    return <ErrorCarga recurso="los empleados" detalle={(e as Error).message} />;
  }
  return <EmpleadosManager demo={modoDemo()} initialData={empleados} catalogos={catalogos} filtros={filtros} hoy={hoyColombia()} />;
}
