/** @format */

import type { Metadata } from "next";
import { unstable_rethrow } from "next/navigation";
import { hoyColombia } from "@/components/perseo/formato";
import { ErrorCarga } from "@/modules/shared";
import { modoDemo } from "@/server/lib/fuente-datos";
import { getCurrentUser } from "@/server/domains/auth";
import { getListasEmpresa, type IListasEmpresa } from "@/server/domains/configuracion/listas";
import { getReglasEmpresa, type IReglasEmpresa } from "@/server/domains/configuracion/reglas";
import { IntegracionesManager } from "@/modules/configuracion/integraciones";

export const metadata: Metadata = { title: "Procesos e integraciones" };

export default async function IntegracionesPage() {
  let reglas: IReglasEmpresa;
  let listas: IListasEmpresa;
  let empresaId: number | null;
  try {
    const [r, l, usuario] = await Promise.all([getReglasEmpresa(hoyColombia().slice(0, 7)), getListasEmpresa(), getCurrentUser()]);
    reglas = r;
    listas = l;
    empresaId = usuario?.companyId ?? null;
  } catch (e) {
    unstable_rethrow(e);
    return <ErrorCarga recurso='los procesos y las integraciones' detalle={(e as Error).message} />;
  }
  return <IntegracionesManager demo={modoDemo()} reglas={reglas} listas={listas} empresaId={empresaId} />;
}
