/** @format */

import type { Metadata } from "next";
import { unstable_rethrow } from "next/navigation";
import { ErrorCarga } from "@/modules/shared";
import { modoDemo } from "@/server/lib/fuente-datos";
import { getRegistrosVarios } from "@/server/domains/tablas/registros";
import { getVoBo, type IFiltroVoBo, type IVoBoMes } from "@/server/domains/programacion/visto-bueno";
import { mesActual } from "@/server/domains/programacion/periodo";
import { VistoBuenoManager } from "@/modules/programacion/visto-bueno";

export const metadata: Metadata = { title: "Visto bueno de programación" };

type Op = { valor: string; texto: string };
const opciones = (xs: unknown): Op[] => (xs as Record<string, unknown>[]).filter((r) => r.estado !== "I").map((r) => ({ valor: String(r.id), texto: String(r.nombre ?? r.id) }));

export default async function VistoBuenoPage() {
  const filtro: IFiltroVoBo = { ...mesActual(), agrupar: "jefes", aprobados: false, estado: "a", cargos: [], areas: [], programadores: [], tipoTrabajador: "todos", unidadId: null };
  let datos: IVoBoMes;
  let catalogos: { unidades: Op[]; areas: Op[]; cargos: Op[] };
  try {
    const [d, reg] = await Promise.all([getVoBo(JSON.stringify(filtro)), getRegistrosVarios(["unidades", "areas", "cargos"] as const)]);
    datos = d;
    catalogos = { unidades: opciones(reg.unidades), areas: opciones(reg.areas), cargos: opciones(reg.cargos) };
  } catch (e) {
    unstable_rethrow(e);
    return <ErrorCarga recurso="el totalizado de horas" detalle={(e as Error).message} />;
  }
  return <VistoBuenoManager demo={modoDemo()} filtroInicial={filtro} inicial={datos} {...catalogos} />;
}
