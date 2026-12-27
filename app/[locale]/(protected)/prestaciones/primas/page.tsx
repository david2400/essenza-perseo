/** @format */

import type { Metadata } from "next";
import { unstable_rethrow } from "next/navigation";
import { ErrorCarga } from "@/modules/shared";
import { modoDemo } from "@/server/lib/fuente-datos";
import { getRegistrosVarios } from "@/server/domains/tablas/registros";
import { PrimasManager } from "@/modules/prestaciones/primas";

export const metadata: Metadata = { title: "Primas y quinquenios" };

export default async function PrimasPage() {
  let unidades: { valor: string; texto: string }[];
  try {
    const reg = await getRegistrosVarios(["unidades"] as const);
    unidades = (reg.unidades as Record<string, unknown>[]).filter((r) => r.estado !== "I").map((r) => ({ valor: String(r.id), texto: String(r.nombre ?? r.id) }));
  } catch (e) {
    unstable_rethrow(e);
    return <ErrorCarga recurso="las primas" detalle={(e as Error).message} />;
  }
  return <PrimasManager demo={modoDemo()} unidades={unidades} />;
}
