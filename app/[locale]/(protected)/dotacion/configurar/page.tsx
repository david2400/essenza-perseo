/** @format */

import type { Metadata } from "next";
import { unstable_rethrow } from "next/navigation";
import { ErrorCarga } from "@/modules/shared";
import { getRegistrosVarios, registrosEsDemo, type Registro } from "@/server/domains/tablas/registros";
import { ConfigurarDotacionManager } from "@/modules/dotacion/configurar";

export const metadata: Metadata = { title: "Configurar dotación" };

export default async function ConfigurarDotacionPage() {
  let datos: Record<"dotaciones" | "tipos-dotacion" | "articulos" | "tipos-articulo" | "proveedores", Registro[]>;
  try {
    datos = await getRegistrosVarios(["dotaciones", "tipos-dotacion", "articulos", "tipos-articulo", "proveedores"] as const);
  } catch (e) {
    unstable_rethrow(e);
    return <ErrorCarga recurso="la configuración de dotación" detalle={(e as Error).message} />;
  }
  return <ConfigurarDotacionManager datos={datos} demo={registrosEsDemo(["dotaciones", "tipos-dotacion", "articulos", "tipos-articulo", "proveedores"])} />;
}
