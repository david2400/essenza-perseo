/** @format */

import type { Metadata } from "next";
import { unstable_rethrow } from "next/navigation";
import { ErrorCarga } from "@/modules/shared";
import { getAccionesContables, getLogContable, type IAccionContable, type ILogContable } from "@/server/domains/archivos/contables";
import { ContablesManager } from "@/modules/archivos/contables";

export const metadata: Metadata = { title: "Archivos contables" };

export default async function ContablesPage() {
  let acciones: IAccionContable[];
  let log: ILogContable[];
  try {
    [acciones, log] = await Promise.all([getAccionesContables(), getLogContable()]);
  } catch (e) {
    unstable_rethrow(e);
    return <ErrorCarga recurso="las acciones contables" detalle={(e as Error).message} />;
  }
  return <ContablesManager acciones={acciones} log={log} />;
}
