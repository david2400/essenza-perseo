/** @format */

import type { Metadata } from "next";
import { modoDemo } from "@/server/lib/fuente-datos";
import { unstable_rethrow } from "next/navigation";
import { ErrorCarga } from "@/modules/shared";
import { getPagosTesoreria, type IPagoTesoreria } from "@/server/domains/servicios/tesoreria";
import { getEmpleadosResumen, type IEmpleadoResumen, recortarEmpleados, CAMPOS_BUSQUEDA } from "@/server/domains/gestion-humana/empleados";
import { PagosTesoreriaManager } from "@/modules/servicios/tesoreria";

export const metadata: Metadata = { title: "Pagos por tesorería" };

export default async function PagosTesoreriaPage() {
  let pagos: IPagoTesoreria[];
  let empleados: IEmpleadoResumen[];
  try {
    [pagos, empleados] = await Promise.all([getPagosTesoreria(), getEmpleadosResumen()]);
  } catch (e) {
    unstable_rethrow(e);
    return <ErrorCarga recurso="los pagos por tesorería" detalle={(e as Error).message} />;
  }
  return <PagosTesoreriaManager demo={modoDemo()} initialData={pagos} empleados={recortarEmpleados(empleados.filter((e) => e.estado === "Activo"), CAMPOS_BUSQUEDA)} />;
}
