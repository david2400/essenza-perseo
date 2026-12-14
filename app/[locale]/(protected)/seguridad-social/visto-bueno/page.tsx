/** @format */

import type { Metadata } from "next";
import { unstable_rethrow } from "next/navigation";
import { ErrorCarga } from "@/modules/shared";
import { getBorradoresPila, type IBorradorPila } from "@/server/domains/seguridad-social/borradores";
import { BorradoresManager } from "@/modules/seguridad-social/visto-bueno";

export const metadata: Metadata = { title: "Visto bueno PILA" };

export default async function VistoBuenoPilaPage() {
  let borradores: IBorradorPila[];
  try {
    borradores = await getBorradoresPila();
  } catch (e) {
    unstable_rethrow(e);
    return <ErrorCarga recurso="los borradores" detalle={(e as Error).message} />;
  }
  return <BorradoresManager initialData={borradores} />;
}
