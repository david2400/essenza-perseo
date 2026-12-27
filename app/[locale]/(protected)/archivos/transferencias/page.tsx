/** @format */

import type { Metadata } from "next";
import { unstable_rethrow } from "next/navigation";
import { ErrorCarga } from "@/modules/shared";
import { modoDemo } from "@/server/lib/fuente-datos";
import { getRegistrosVarios } from "@/server/domains/tablas/registros";
import { TransferenciasManager } from "@/modules/archivos/transferencias";

export const metadata: Metadata = { title: "Transferencias bancarias" };

export default async function TransferenciasPage() {
  let unidades: { valor: string; texto: string }[];
  try {
    const reg = await getRegistrosVarios(["unidades"] as const);
    unidades = (reg.unidades as Record<string, unknown>[]).filter((r) => r.estado !== "I").map((r) => ({ valor: String(r.id), texto: String(r.nombre ?? r.id) }));
  } catch (e) {
    unstable_rethrow(e);
    return <ErrorCarga recurso="las unidades de pago" detalle={(e as Error).message} />;
  }
  return <TransferenciasManager demo={modoDemo()} unidades={unidades} />;
}
