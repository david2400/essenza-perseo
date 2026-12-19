/** @format */

import type { Metadata } from "next";
import { modoDemo } from "@/server/lib/fuente-datos";
import { unstable_rethrow } from "next/navigation";
import { ErrorCarga } from "@/modules/shared";
import { getContratos, type IContrato } from "@/server/domains/gestion-humana/contratos";
import { getEmpleados, type IEmpleado } from "@/server/domains/gestion-humana/empleados";
import { getCatalogos, type ICatalogos } from "@/server/domains/catalogos";
import { RetirosManager } from "@/modules/gestion-humana/retiros";

export const metadata: Metadata = { title: "Retiros" };

export default async function RetirosPage() {
  let contratos: IContrato[];
  let empleados: IEmpleado[];
  let catalogos: ICatalogos;
  try {
    [contratos, empleados, catalogos] = await Promise.all([getContratos(), getEmpleados(), getCatalogos()]);
  } catch (e) {
    unstable_rethrow(e);
    return <ErrorCarga recurso="los retiros" detalle={(e as Error).message} />;
  }
  return <RetirosManager demo={modoDemo()} contratos={contratos} empleados={empleados} catalogos={catalogos} />;
}
