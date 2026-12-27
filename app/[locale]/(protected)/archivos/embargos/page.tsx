/** @format */

import type { Metadata } from "next";
import { modoDemo } from "@/server/lib/fuente-datos";
import { EmbargosPlanoManager } from "@/modules/archivos/embargos";

export const metadata: Metadata = { title: "Plano de embargos" };

export default function EmbargosPlanoPage() {
  return <EmbargosPlanoManager demo={modoDemo()} />;
}
