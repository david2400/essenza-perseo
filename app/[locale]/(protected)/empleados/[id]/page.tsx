/** @format */

import type { Metadata } from "next";
import { modoDemo } from "@/server/lib/fuente-datos";
import { noEncontrado } from "@/server/lib/no-encontrado";
import { notFound, unstable_rethrow } from "next/navigation";
import { getFotoEmpleado, getHojaVida, getOpcionesHojaVida, type IFotoEmpleado, type IHojaVida, type IOpcionesHojaVida } from "@/server/domains/gestion-humana/empleados";
import { getContratosEmpleado, type IContrato } from "@/server/domains/gestion-humana/contratos";
import { getCatalogos, type ICatalogos } from "@/server/domains/catalogos";
import { getDepartamentos, type IUbicacion } from "@/server/domains/servicios/viaticos";
import { HojaVida } from "@/modules/gestion-humana/empleados";
import { ErrorCarga } from "@/modules/shared";

export const metadata: Metadata = { title: "Hoja de vida" };

export default async function HojaVidaPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ tab?: string }> }) {
  const [{ id }, { tab }] = await Promise.all([params, searchParams]);
  const empleadoId = Number(id);
  if (!Number.isInteger(empleadoId) || empleadoId <= 0) notFound();
  let hojaVida: IHojaVida;
  let contratos: IContrato[];
  let catalogos: ICatalogos;
  let foto: IFotoEmpleado;
  let opciones: IOpcionesHojaVida;
  let departamentos: IUbicacion[];
  try {
    [hojaVida, contratos, catalogos, foto, opciones, departamentos] = await Promise.all([
      getHojaVida(empleadoId).catch(noEncontrado),
      getContratosEmpleado(empleadoId),
      getCatalogos(),
      getFotoEmpleado(empleadoId),
      getOpcionesHojaVida(),
      getDepartamentos(),
    ]);
  } catch (e) {
    unstable_rethrow(e);
    return <ErrorCarga recurso="la hoja de vida" detalle={(e as Error).message} />;
  }
  return <HojaVida demo={modoDemo()} hojaVida={hojaVida} contratos={contratos} catalogos={catalogos} foto={foto.src} opciones={opciones} departamentos={departamentos} tab={tab} />;
}
