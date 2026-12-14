/** @format */

import type { Metadata } from "next";
import { unstable_rethrow } from "next/navigation";
import { ErrorCarga } from "@/modules/shared";
import { getCesantias, type ICesantia } from "@/server/domains/prestaciones/cesantias";
import { CesantiasManager } from "@/modules/prestaciones/cesantias";

export const metadata: Metadata = { title: "Cesantías" };

export default async function CesantiasPage() {
  let cesantias: ICesantia[];
  try {
    cesantias = await getCesantias();
  } catch (e) {
    unstable_rethrow(e);
    return <ErrorCarga recurso="las cesantías" detalle={(e as Error).message} />;
  }
  return <CesantiasManager initialData={cesantias} />;
}
