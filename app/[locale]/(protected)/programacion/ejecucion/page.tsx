/** @format */

import type { Metadata } from "next";
import { unstable_rethrow } from "next/navigation";
import { ErrorCarga } from "@/modules/shared";
import { modoDemo } from "@/server/lib/fuente-datos";
import { getRegistrosVarios } from "@/server/domains/tablas/registros";
import { getEjecucion, type IEjecucionDia, type IFiltroEjecucion } from "@/server/domains/programacion/ejecucion";
import { mesActual } from "@/server/domains/programacion/periodo";
import { EjecucionManager } from "@/modules/programacion/ejecucion";

export const metadata: Metadata = { title: "Programación vs ejecución" };

type Op = { valor: string; texto: string };
const opciones = (xs: unknown): Op[] => (xs as Record<string, unknown>[]).filter((r) => r.estado !== "I").map((r) => ({ valor: String(r.id), texto: String(r.nombre ?? r.id) }));

export default async function EjecucionPage() {
  const filtro: IFiltroEjecucion = { ...mesActual(), quincena: 0, agrupar: "jefes", unidades: [], voBoFinal: "todos" };
  let datos: IEjecucionDia[];
  let unidades: Op[];
  try {
    const [d, reg] = await Promise.all([getEjecucion(JSON.stringify(filtro)), getRegistrosVarios(["unidades"] as const)]);
    datos = d;
    unidades = opciones(reg.unidades);
  } catch (e) {
    unstable_rethrow(e);
    return <ErrorCarga recurso="la ejecución" detalle={(e as Error).message} />;
  }
  return <EjecucionManager demo={modoDemo()} filtroInicial={filtro} inicial={datos} unidades={unidades} />;
}
