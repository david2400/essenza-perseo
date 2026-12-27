/** @format */

import type { Metadata } from "next";
import { unstable_rethrow } from "next/navigation";
import { ErrorCarga } from "@/modules/shared";
import { modoDemo } from "@/server/lib/fuente-datos";
import { getInformeIc, getPoblacionIc, type IInformeIc, type IPoblacionIc } from "@/server/domains/informes/incapacidades";
import { getEmpleadosResumen, type IEmpleadoResumen } from "@/server/domains/gestion-humana/empleados";
import { InformeIncapacidadesManager } from "@/modules/informes/incapacidades";

export const metadata: Metadata = { title: "Informe de incapacidades" };

export default async function InformeIncapacidadesPage() {
  const hoy = new Date();
  const anio = hoy.getFullYear();
  const mes = hoy.getMonth() + 1;
  let datos: IInformeIc;
  let poblacion: IPoblacionIc[];
  let empleados: IEmpleadoResumen[];
  try {
    [datos, poblacion, empleados] = await Promise.all([getInformeIc("todo"), getPoblacionIc("todo", anio, mes), getEmpleadosResumen()]);
  } catch (e) {
    unstable_rethrow(e);
    return <ErrorCarga recurso="el informe de incapacidades" detalle={(e as Error).message} />;
  }
  const nombres = Object.fromEntries(empleados.map((e) => [e.id, e.nombre]));
  return <InformeIncapacidadesManager demo={modoDemo()} inicial={datos} poblacionInicial={poblacion} anio={anio} mes={mes} nombres={nombres} />;
}
