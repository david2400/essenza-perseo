/** @format */

import type { Metadata } from "next";
import { unstable_rethrow } from "next/navigation";
import { ErrorCarga } from "@/modules/shared";
import { getPrimas, getQuinquenios, type IPrima, type IQuinquenio } from "@/server/domains/prestaciones/primas";
import { PrimasManager } from "@/modules/prestaciones/primas";

export const metadata: Metadata = { title: "Primas y quinquenios" };

export default async function PrimasPage() {
  let primas: IPrima[];
  let quinquenios: IQuinquenio[];
  try {
    [primas, quinquenios] = await Promise.all([getPrimas(), getQuinquenios()]);
  } catch (e) {
    unstable_rethrow(e);
    return <ErrorCarga recurso="las primas" detalle={(e as Error).message} />;
  }
  return <PrimasManager primas={primas} quinquenios={quinquenios} />;
}
