/** @format */

import type { Metadata } from "next";
import { unstable_rethrow } from "next/navigation";
import { ErrorCarga } from "@/modules/shared";
import { modoDemo } from "@/server/lib/fuente-datos";
import { getVinculaciones, type IVinculacion } from "@/server/domains/gestion-humana/vinculaciones";
import { CAMPOS_BUSQUEDA, getEmpleadosResumen, recortarEmpleados, type IEmpleadoResumen } from "@/server/domains/gestion-humana/empleados";
import { getRegistrosVarios } from "@/server/domains/tablas/registros";
import { VinculacionManager } from "@/modules/gestion-humana/vinculacion";

export const metadata: Metadata = { title: "Vinculación de personal" };

type Op = { valor: string; texto: string };
const opciones = (xs: unknown): Op[] => (xs as Record<string, unknown>[]).filter((r) => r.estado !== "I").map((r) => ({ valor: String(r.id), texto: String(r.nombre ?? r.id) }));

export default async function VinculacionPage() {
  let vinculaciones: IVinculacion[];
  let empleados: IEmpleadoResumen[];
  let reg: Record<"unidades" | "areas" | "cargos" | "tipos-contrato", unknown>;
  try {
    [vinculaciones, empleados, reg] = await Promise.all([getVinculaciones(true), getEmpleadosResumen(), getRegistrosVarios(["unidades", "areas", "cargos", "tipos-contrato"] as const)]);
  } catch (e) {
    unstable_rethrow(e);
    return <ErrorCarga recurso="las solicitudes de vinculación" detalle={(e as Error).message} />;
  }
  return (
    <VinculacionManager
      demo={modoDemo()}
      initialData={vinculaciones}
      unidades={opciones(reg.unidades)}
      areas={opciones(reg.areas)}
      cargos={opciones(reg.cargos)}
      tiposContrato={opciones(reg["tipos-contrato"])}
      empleados={recortarEmpleados(empleados, CAMPOS_BUSQUEDA)}
    />
  );
}
