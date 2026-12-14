/** @format */

import type { Metadata } from "next";
import { unstable_rethrow } from "next/navigation";
import { ErrorCarga } from "@/modules/shared";
import { getSuplementarios, type ISuplementario } from "@/server/domains/informes/suplementarios";
import { SuplementariosManager } from "@/modules/informes/suplementarios";

export const metadata: Metadata = { title: "Horas suplementarias" };

export default async function SuplementariosPage() {
  let filas: ISuplementario[];
  try {
    filas = await getSuplementarios();
  } catch (e) {
    unstable_rethrow(e);
    return <ErrorCarga recurso="las horas suplementarias" detalle={(e as Error).message} />;
  }
  return <SuplementariosManager initialData={filas} />;
}
