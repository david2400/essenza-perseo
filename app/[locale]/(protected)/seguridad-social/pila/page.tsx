/** @format */

import type { Metadata } from "next";
import { unstable_rethrow } from "next/navigation";
import { ErrorCarga } from "@/modules/shared";
import { modoDemo } from "@/server/lib/fuente-datos";
import { getPeriodosPila, getPlanillaPila, getUnidadesPila, type IPlanillaPila, type IUnidadPila } from "@/server/domains/seguridad-social/pila";
import { PilaManager } from "@/modules/seguridad-social/pila";

export const metadata: Metadata = { title: "Aportes PILA" };

export default async function PilaPage() {
  let periodos: { anio: number; mes: number }[];
  let unidades: IUnidadPila[];
  let inicial: IPlanillaPila | null = null;
  try {
    [periodos, unidades] = await Promise.all([getPeriodosPila(), getUnidadesPila()]);
    const p = periodos[0];
    const u = unidades[0];
    if (p && u) inicial = await getPlanillaPila(p.anio, p.mes, u.id);
  } catch (e) {
    unstable_rethrow(e);
    return <ErrorCarga recurso="la planilla PILA" detalle={(e as Error).message} />;
  }
  return <PilaManager demo={modoDemo()} periodos={periodos} unidades={unidades} inicial={inicial} />;
}
