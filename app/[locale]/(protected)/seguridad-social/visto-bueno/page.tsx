/** @format */

import type { Metadata } from "next";
import { unstable_rethrow } from "next/navigation";
import { ErrorCarga } from "@/modules/shared";
import { modoDemo } from "@/server/lib/fuente-datos";
import { getRevisionBorradores, type IRevisionBorradores } from "@/server/domains/seguridad-social/borradores";
import { getPeriodosPila } from "@/server/domains/seguridad-social/pila";
import { BorradoresManager } from "@/modules/seguridad-social/visto-bueno";

export const metadata: Metadata = { title: "Ajustes y visto bueno PILA" };

export default async function VistoBuenoPilaPage() {
  let revision: IRevisionBorradores;
  let periodos: { anio: number; mes: number }[];
  try {
    [revision, periodos] = await Promise.all([getRevisionBorradores(), getPeriodosPila()]);
  } catch (e) {
    unstable_rethrow(e);
    return <ErrorCarga recurso="los borradores de la planilla" detalle={(e as Error).message} />;
  }
  return <BorradoresManager demo={modoDemo()} revision={revision} periodos={periodos} />;
}
