/** @format */

import type { Metadata } from "next";
import { unstable_rethrow } from "next/navigation";
import { ErrorCarga } from "@/modules/shared";
import { getTotalesVoBo, type ITotalVoBo } from "@/server/domains/programacion/visto-bueno";
import { VistoBuenoManager } from "@/modules/programacion/visto-bueno";

export const metadata: Metadata = { title: "Visto bueno de programación" };

export default async function VistoBuenoPage() {
  let totales: ITotalVoBo[];
  try {
    totales = await getTotalesVoBo();
  } catch (e) {
    unstable_rethrow(e);
    return <ErrorCarga recurso="el totalizado de horas" detalle={(e as Error).message} />;
  }
  return <VistoBuenoManager initialData={totales} />;
}
