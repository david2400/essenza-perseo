/** @format */

import type { Metadata } from "next";
import { unstable_rethrow } from "next/navigation";
import { ErrorCarga } from "@/modules/shared";
import { getTallasEmpleados, type ITallasEmpleado } from "@/server/domains/dotacion/tallas";
import { getRegistros, type Registro } from "@/server/domains/tablas/registros";
import { TallasManager } from "@/modules/dotacion/tallas";

export const metadata: Metadata = { title: "Tallas de empleados" };

export default async function TallasPage() {
  let tallas: ITallasEmpleado[];
  let dotaciones: Registro[];
  try {
    [tallas, dotaciones] = await Promise.all([getTallasEmpleados(), getRegistros("dotaciones")]);
  } catch (e) {
    unstable_rethrow(e);
    return <ErrorCarga recurso="las tallas de los empleados" detalle={(e as Error).message} />;
  }
  return <TallasManager initialData={tallas} dotaciones={dotaciones.filter((d) => d.estado !== "I").map((d) => String(d.nombre))} />;
}
