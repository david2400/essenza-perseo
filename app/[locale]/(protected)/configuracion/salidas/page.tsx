/** @format */

import type { Metadata } from "next";
import { unstable_rethrow } from "next/navigation";
import { ErrorCarga } from "@/modules/shared";
import { modoDemo } from "@/server/lib/fuente-datos";
import { getListasEmpresa, type IListasEmpresa } from "@/server/domains/configuracion/listas";
import { getPerfilSalidas, type IPerfilSalidas } from "@/server/domains/configuracion/salidas";
import { getEmpleadosResumen } from "@/server/domains/gestion-humana/empleados";
import { SalidasManager } from "@/modules/configuracion/salidas";

export const metadata: Metadata = { title: "Archivos y contabilidad" };

export default async function SalidasPage() {
  let perfil: IPerfilSalidas;
  let listas: IListasEmpresa;
  try {
    const [p, l, empleados] = await Promise.all([getPerfilSalidas(), getListasEmpresa(), getEmpleadosResumen()]);
    perfil = p;
    listas = { ...l, opciones: { ...l.opciones, EMPLOYEE: empleados.map((e) => ({ id: e.id, nombre: `${e.cedula} · ${e.nombre}`, activa: true })) } };
  } catch (e) {
    unstable_rethrow(e);
    return <ErrorCarga recurso='los datos de los archivos y la contabilidad' detalle={(e as Error).message} />;
  }
  return <SalidasManager demo={modoDemo()} perfil={perfil} listas={listas} />;
}
