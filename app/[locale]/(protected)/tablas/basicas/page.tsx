/** @format */

import type { Metadata } from "next";
import { unstable_rethrow } from "next/navigation";
import { ErrorCarga } from "@/modules/shared";
import { getRegistrosVarios, registrosEsDemo, type Registro } from "@/server/domains/tablas/registros";
import { BasicasManager } from "@/modules/tablas/basicas";

export const metadata: Metadata = { title: "Tablas básicas" };

const TIPOS = ["estado-civil", "pertenencia-etnica", "parentescos", "tipos-estudio", "habitos", "antecedentes", "calificador", "opciones-calificador", "profesiones", "bancos", "documentos"] as const;

export default async function BasicasPage() {
  let datos: Record<(typeof TIPOS)[number], Registro[]>;
  try {
    datos = await getRegistrosVarios(TIPOS);
  } catch (e) {
    unstable_rethrow(e);
    return <ErrorCarga recurso="las tablas básicas" detalle={(e as Error).message} />;
  }
  return <BasicasManager datos={datos} demo={TIPOS.filter((t) => registrosEsDemo([t]))} />;
}
