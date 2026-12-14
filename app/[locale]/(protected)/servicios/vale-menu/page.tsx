/** @format */

import type { Metadata } from "next";
import { unstable_rethrow } from "next/navigation";
import { ErrorCarga } from "@/modules/shared";
import { getValeMenu, type IValeMenu } from "@/server/domains/servicios/vale-menu";
import { getEmpleados, type IEmpleado } from "@/server/domains/gestion-humana/empleados";
import { ValeMenuManager } from "@/modules/servicios/vale-menu";

export const metadata: Metadata = { title: "Vale menú" };

export default async function ValeMenuPage() {
  let vale: IValeMenu;
  let empleados: IEmpleado[];
  try {
    [vale, empleados] = await Promise.all([getValeMenu(), getEmpleados()]);
  } catch (e) {
    unstable_rethrow(e);
    return <ErrorCarga recurso="el vale menú" detalle={(e as Error).message} />;
  }
  return <ValeMenuManager initialData={vale} empleados={empleados.filter((e) => e.estado === "Activo")} />;
}
