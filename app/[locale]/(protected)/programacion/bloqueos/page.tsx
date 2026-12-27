/** @format */

import type { Metadata } from "next";
import { unstable_rethrow } from "next/navigation";
import { ErrorCarga } from "@/modules/shared";
import { modoDemo } from "@/server/lib/fuente-datos";
import { getEmpleadosResumen, recortarEmpleados } from "@/server/domains/gestion-humana/empleados";
import { getRegistrosVarios } from "@/server/domains/tablas/registros";
import { getBloqueos, type IBloqueo } from "@/server/domains/programacion/bloqueos";
import { BloqueosManager, type IEmpleadoProgramacion } from "@/modules/programacion/bloqueos";

export const metadata: Metadata = { title: "Bloqueos y programadores" };

const opciones = (xs: unknown) => (xs as Record<string, unknown>[]).filter((r) => r.estado !== "I").map((r) => ({ valor: String(r.id), texto: String(r.nombre ?? r.id) }));

export default async function BloqueosPage() {
  let bloqueos: IBloqueo[];
  let empleados: IEmpleadoProgramacion[];
  let areas: { valor: string; texto: string }[];
  let cargos: { valor: string; texto: string }[];
  let unidades: { valor: string; texto: string }[];
  try {
    const [b, e, reg] = await Promise.all([getBloqueos(), getEmpleadosResumen(), getRegistrosVarios(["areas", "cargos", "unidades"] as const)]);
    bloqueos = b;
    empleados = e.map((x) => ({ id: x.id, cedula: x.cedula, nombre: x.nombre, cargo: x.cargo }));
    areas = opciones(reg.areas);
    cargos = opciones(reg.cargos);
    unidades = opciones(reg.unidades);
  } catch (e) {
    unstable_rethrow(e);
    return <ErrorCarga recurso="los programadores de turnos" detalle={(e as Error).message} />;
  }
  return <BloqueosManager demo={modoDemo()} bloqueos={bloqueos} empleados={recortarEmpleados(empleados, ["id", "cedula", "nombre", "cargo"])} areas={areas} cargos={cargos} unidades={unidades} />;
}
