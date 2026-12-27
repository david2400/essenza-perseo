/** @format */

import type { Metadata } from "next";
import { unstable_rethrow } from "next/navigation";
import { ErrorCarga } from "@/modules/shared";
import { modoDemo } from "@/server/lib/fuente-datos";
import { getConceptosRetroactivo, getEquivalenciasRetroactivo, type IConceptoRetro, type IEquivalenciaRetro } from "@/server/domains/nomina/retroactivo";
import { getEmpleadosResumen, recortarEmpleados } from "@/server/domains/gestion-humana/empleados";
import { getRegistrosVarios } from "@/server/domains/tablas/registros";
import { RetroactivoManager, type IEmpleadoFiltroRetro } from "@/modules/nomina/retroactivo";

export const metadata: Metadata = { title: "Ajuste y retroactivo" };

export default async function RetroactivoPage() {
  let conceptos: IConceptoRetro[];
  let equivalencias: IEquivalenciaRetro[];
  let empleados: IEmpleadoFiltroRetro[];
  let unidades: { valor: string; texto: string }[];
  try {
    const [c, q, e, reg] = await Promise.all([getConceptosRetroactivo(), getEquivalenciasRetroactivo(), getEmpleadosResumen(), getRegistrosVarios(["unidades"] as const)]);
    [conceptos, equivalencias] = [c, q];
    empleados = e.filter((x) => x.estado === "Activo").map((x) => ({ id: x.id, cedula: x.cedula, nombre: x.nombre, unidad: x.unidad }));
    unidades = (reg.unidades as Record<string, unknown>[]).filter((r) => r.estado !== "I").map((r) => ({ valor: String(r.id), texto: String(r.nombre ?? r.id) }));
  } catch (e) {
    unstable_rethrow(e);
    return <ErrorCarga recurso="el retroactivo" detalle={(e as Error).message} />;
  }
  return <RetroactivoManager demo={modoDemo()} conceptos={conceptos} equivalencias={equivalencias} empleados={recortarEmpleados(empleados, ["id", "cedula", "nombre", "unidad"])} unidades={unidades} />;
}
