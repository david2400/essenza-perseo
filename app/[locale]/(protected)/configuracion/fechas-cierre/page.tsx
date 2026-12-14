/** @format */

import type { Metadata } from "next";
import { unstable_rethrow } from "next/navigation";
import { ErrorCarga } from "@/modules/shared";
import { getAniosCierre, getFechasCierre, type IFechaCierre } from "@/server/domains/configuracion/fechas-cierre";
import { FechasCierreManager } from "@/modules/configuracion/fechas-cierre";

export const metadata: Metadata = { title: "Fechas de cierre" };

export default async function FechasCierrePage() {
  let anios: number[];
  let fechas: IFechaCierre[];
  try {
    [anios, fechas] = await Promise.all([getAniosCierre(), getFechasCierre(2026)]);
  } catch (e) {
    unstable_rethrow(e);
    return <ErrorCarga recurso="las fechas de cierre" detalle={(e as Error).message} />;
  }
  return <FechasCierreManager anios={anios} inicial={fechas} />;
}
