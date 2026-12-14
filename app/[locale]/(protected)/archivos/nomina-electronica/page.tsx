/** @format */

import type { Metadata } from "next";
import { unstable_rethrow } from "next/navigation";
import { ErrorCarga } from "@/modules/shared";
import { getDocumentosNel, type IDocumentoNel } from "@/server/domains/archivos/nomina-electronica";
import { NominaElectronicaManager } from "@/modules/archivos/nomina-electronica";

export const metadata: Metadata = { title: "Nómina electrónica" };

export default async function NominaElectronicaPage() {
  let docs: IDocumentoNel[];
  try {
    docs = await getDocumentosNel();
  } catch (e) {
    unstable_rethrow(e);
    return <ErrorCarga recurso="la nómina electrónica" detalle={(e as Error).message} />;
  }
  return <NominaElectronicaManager initialData={docs} />;
}
