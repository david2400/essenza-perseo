"use server";

import { certificado220Action } from "@/server/domains/informes/retencion";
import type { ICertificado220 } from "@/server/domains/informes/retencion";

export async function certificado220ServerAction(empleadoId: number, anio: number) {
  return certificado220Action(empleadoId, anio);
}
