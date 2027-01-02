/** @format */

import type { Metadata } from "next";
import { unstable_rethrow } from "next/navigation";
import { hoyColombia } from "@/components/perseo/formato";
import { ErrorCarga } from "@/modules/shared";
import { modoDemo } from "@/server/lib/fuente-datos";
import { getFestivos, getValoresLey, type IFestivo, type IValoresLey } from "@/server/domains/configuracion/valores-ley";
import { ValoresLeyManager } from "@/modules/configuracion/valores-ley";

export const metadata: Metadata = { title: "Valores de ley" };

export default async function ValoresLeyPage() {
  const mes = hoyColombia().slice(0, 7);
  let datos: [IValoresLey, IFestivo[]];
  try {
    datos = await Promise.all([getValoresLey(mes), getFestivos(Number(mes.slice(0, 4)))]);
  } catch (e) {
    unstable_rethrow(e);
    return <ErrorCarga recurso='los valores de ley' detalle={(e as Error).message} />;
  }
  return <ValoresLeyManager demo={modoDemo()} inicial={datos[0]} festivosIniciales={datos[1]} />;
}
