/** @format */

import type { Metadata } from "next";
import { unstable_rethrow } from "next/navigation";
import { ErrorCarga } from "@/modules/shared";
import { getMonitorTransferencias, type IMonitorTransferencias } from "@/server/domains/archivos/transferencias";
import { TransferenciasManager } from "@/modules/archivos/transferencias";

export const metadata: Metadata = { title: "Transferencias bancarias" };

export default async function TransferenciasPage() {
  let monitor: IMonitorTransferencias;
  try {
    monitor = await getMonitorTransferencias();
  } catch (e) {
    unstable_rethrow(e);
    return <ErrorCarga recurso="las transferencias" detalle={(e as Error).message} />;
  }
  return <TransferenciasManager inicial={monitor} />;
}
