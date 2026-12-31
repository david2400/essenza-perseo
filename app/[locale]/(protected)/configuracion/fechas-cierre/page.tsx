/** @format */

import type { Metadata } from "next";
import { unstable_rethrow } from "next/navigation";
import { ErrorCarga } from "@/modules/shared";
import { modoDemo } from "@/server/lib/fuente-datos";
import { getFechasCierre, getJornadasCierre, type IFiltroCierre, type IJornadaCierre, type IVentanaCierre } from "@/server/domains/configuracion/fechas-cierre";
import { mesActual } from "@/server/domains/programacion/periodo";
import { FechasCierreManager } from "@/modules/configuracion/fechas-cierre";

export const metadata: Metadata = { title: "Fechas de cierre" };

export default async function FechasCierrePage() {
  const filtro: IFiltroCierre = { jornadaId: null, anio: mesActual().anio, fecha: null };
  let ventanas: IVentanaCierre[];
  let jornadas: IJornadaCierre[];
  try {
    [ventanas, jornadas] = await Promise.all([getFechasCierre(filtro), getJornadasCierre()]);
  } catch (e) {
    unstable_rethrow(e);
    return <ErrorCarga recurso="las fechas de cierre" detalle={(e as Error).message} />;
  }
  return <FechasCierreManager demo={modoDemo()} filtroInicial={filtro} inicial={ventanas} jornadas={jornadas} />;
}
