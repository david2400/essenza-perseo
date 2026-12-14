/** @format */

import type { Metadata } from "next";
import { unstable_rethrow } from "next/navigation";
import { ErrorCarga } from "@/modules/shared";
import { getBloqueos, getProgramadores, type IBloqueo, type IProgramador } from "@/server/domains/programacion/bloqueos";
import { BloqueosManager } from "@/modules/programacion/bloqueos";

export const metadata: Metadata = { title: "Bloqueos de programación" };

export default async function BloqueosPage() {
  let bloqueos: IBloqueo[];
  let programadores: IProgramador[];
  try {
    [bloqueos, programadores] = await Promise.all([getBloqueos(), getProgramadores()]);
  } catch (e) {
    unstable_rethrow(e);
    return <ErrorCarga recurso="los bloqueos" detalle={(e as Error).message} />;
  }
  return <BloqueosManager bloqueos={bloqueos} programadores={programadores} />;
}
