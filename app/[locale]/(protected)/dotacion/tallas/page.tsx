/** @format */

import type { Metadata } from "next";
import { unstable_rethrow } from "next/navigation";
import { ErrorCarga } from "@/modules/shared";
import { modoDemo } from "@/server/lib/fuente-datos";
import { getEmpleadosDotacion, getTiposArticuloDotacion, type IEmpleadoDotacion, type ITipoArticuloDotacion } from "@/server/domains/dotacion/tallas";
import { getRegistrosVarios } from "@/server/domains/tablas/registros";
import { TallasManager } from "@/modules/dotacion/tallas";

export const metadata: Metadata = { title: "Tallas de empleados" };

export default async function TallasPage() {
  let empleados: IEmpleadoDotacion[];
  let tipos: ITipoArticuloDotacion[];
  let opciones: { unidades: { valor: string; texto: string }[]; areas: { valor: string; texto: string }[] };
  try {
    const [e, t, reg] = await Promise.all([getEmpleadosDotacion(), getTiposArticuloDotacion(), getRegistrosVarios(["unidades", "areas"] as const)]);
    [empleados, tipos] = [e, t];
    const op = (rs: Record<string, unknown>[]) => rs.filter((r) => r.estado !== "I").map((r) => ({ valor: String(r.id), texto: String(r.nombre ?? r.id) }));
    opciones = { unidades: op(reg.unidades), areas: op(reg.areas) };
  } catch (e) {
    unstable_rethrow(e);
    return <ErrorCarga recurso="las tallas de los empleados" detalle={(e as Error).message} />;
  }
  return <TallasManager demo={modoDemo()} inicial={empleados} tipos={tipos} unidades={opciones.unidades} areas={opciones.areas} />;
}
