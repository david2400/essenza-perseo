/** @format */

import type { Metadata } from "next";
import { unstable_rethrow } from "next/navigation";
import { ErrorCarga } from "@/modules/shared";
import { modoDemo } from "@/server/lib/fuente-datos";
import { getEmpleadosResumen, recortarEmpleados, CAMPOS_BUSQUEDA } from "@/server/domains/gestion-humana/empleados";
import { getRegistrosVarios } from "@/server/domains/tablas/registros";
import { VacacionesManager, type IEmpleadoVacaciones } from "@/modules/prestaciones/vacaciones";

export const metadata: Metadata = { title: "Vacaciones" };

export default async function VacacionesPage() {
  let unidades: { valor: string; texto: string }[];
  let empleados: IEmpleadoVacaciones[];
  try {
    const [reg, e] = await Promise.all([getRegistrosVarios(["unidades"] as const), getEmpleadosResumen()]);
    unidades = (reg.unidades as Record<string, unknown>[]).filter((r) => r.estado !== "I").map((r) => ({ valor: String(r.id), texto: String(r.nombre ?? r.id) }));
    empleados = e.filter((x) => x.estado === "Activo").map((x) => ({ id: x.id, cedula: x.cedula, nombre: x.nombre }));
  } catch (e) {
    unstable_rethrow(e);
    return <ErrorCarga recurso="las vacaciones" detalle={(e as Error).message} />;
  }
  return <VacacionesManager demo={modoDemo()} unidades={unidades} empleados={recortarEmpleados(empleados, CAMPOS_BUSQUEDA)} />;
}
