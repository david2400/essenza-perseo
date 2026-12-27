/** @format */

import type { Metadata } from "next";
import { modoDemo } from "@/server/lib/fuente-datos";
import { NominaElectronicaManager } from "@/modules/archivos/nomina-electronica";

export const metadata: Metadata = { title: "Nómina electrónica" };

export default function NominaElectronicaPage() {
  return <NominaElectronicaManager demo={modoDemo()} />;
}
