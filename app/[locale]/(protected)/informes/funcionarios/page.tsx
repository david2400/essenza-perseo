/** @format */

import type { Metadata } from "next";
import { modoDemo } from "@/server/lib/fuente-datos";
import { EstadisticaFuncionariosManager } from "@/modules/informes/funcionarios";

export const metadata: Metadata = { title: "Estadística 2005A" };

export default function EstadisticaFuncionariosPage() {
  return <EstadisticaFuncionariosManager demo={modoDemo()} />;
}
