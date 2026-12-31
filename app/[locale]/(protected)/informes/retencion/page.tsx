/** @format */

import type { Metadata } from "next";
import { unstable_rethrow } from "next/navigation";
import { ErrorCarga } from "@/modules/shared";
import { modoDemo } from "@/server/lib/fuente-datos";
import {
  getCertificadoAnio,
  getClasificacionCertificado,
  getConceptosCertificado,
  type ICertificadoAnio,
  type IClasificacionCertificado,
  type IConceptoCertificado,
} from "@/server/domains/informes/retencion";
import { CertificadoRetencionManager } from "@/modules/informes/retencion";

export const metadata: Metadata = { title: "Certificado de ingresos y retenciones" };

export default async function CertificadoRetencionPage() {
  // Año gravable anterior: el certificado se expide sobre el año cerrado.
  const anio = new Date(Date.now() - 5 * 3600_000).getUTCFullYear() - 1;
  let datos: ICertificadoAnio;
  let clasificacion: IClasificacionCertificado;
  let conceptos: IConceptoCertificado[];
  try {
    [datos, clasificacion, conceptos] = await Promise.all([getCertificadoAnio(anio), getClasificacionCertificado(), getConceptosCertificado()]);
  } catch (e) {
    unstable_rethrow(e);
    return <ErrorCarga recurso="el certificado de ingresos y retenciones" detalle={(e as Error).message} />;
  }
  return <CertificadoRetencionManager demo={modoDemo()} inicial={datos} clasificacionInicial={clasificacion} conceptos={conceptos} />;
}
