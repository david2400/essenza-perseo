/** @format */

import type { Metadata } from "next";
import { modoDemo } from "@/server/lib/fuente-datos";
import { unstable_rethrow } from "next/navigation";
import { ErrorCarga } from "@/modules/shared";
import { getArticulosDotacion, getSaldosDotacion, type ISaldoArticulo } from "@/server/domains/dotacion/inventario";
import { getRegistros, type Registro } from "@/server/domains/tablas/registros";
import { InventarioDotacionManager } from "@/modules/dotacion/inventario";

export const metadata: Metadata = { title: "Inventario de dotación" };

export default async function InventarioDotacionPage() {
  let saldos: ISaldoArticulo[];
  let articulos: Awaited<ReturnType<typeof getArticulosDotacion>>;
  let proveedores: Registro[];
  try {
    [saldos, articulos, proveedores] = await Promise.all([getSaldosDotacion(), getArticulosDotacion(), getRegistros("proveedores")]);
  } catch (e) {
    unstable_rethrow(e);
    return <ErrorCarga recurso="el inventario de dotación" detalle={(e as Error).message} />;
  }
  return <InventarioDotacionManager demo={modoDemo()} saldos={saldos} articulos={articulos} proveedores={proveedores.filter((p) => p.estado !== "I").map((p) => String(p.nombre))} />;
}
