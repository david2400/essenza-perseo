/** @format */

import type { Metadata } from "next";
import { modoDemo } from "@/server/lib/fuente-datos";
import { ServerApiError } from "@/server/lib/types";
import { unstable_rethrow } from "next/navigation";
import { ErrorCarga } from "@/modules/shared";
import { getFrecuenciasPago, getPrenomina, type IFiltroPrenomina, type IPrenominaFila } from "@/server/domains/nomina/prenomina";
import { getPeriodoActual } from "@/server/domains/nomina/periodos";
import { getCatalogos, type ICatalogos } from "@/server/domains/catalogos";
import { getEmpleadosResumen, type IEmpleadoResumen, recortarEmpleados, CAMPOS_BUSQUEDA } from "@/server/domains/gestion-humana/empleados";
import { PrenominaManager } from "@/modules/nomina/prenomina";

export const metadata: Metadata = { title: "Prenómina" };

/** Periodo con que abre: el que está en curso; si aún no hay periodos creados, la quincena de hoy. */
async function filtroInicial(): Promise<IFiltroPrenomina> {
  const base = { origen: "prenomina", empleadoId: null, unidad: "", area: "", cargo: "", frecuencia: "" } as const;
  try {
    const p = await getPeriodoActual();
    return { ...base, anio: p.anio, mes: p.mes, quincena: p.quincena };
  } catch (e) {
    if (!(e instanceof ServerApiError) || e.status !== 404) throw e;
    const hoy = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Bogota" }).format(new Date());
    return { ...base, anio: Number(hoy.slice(0, 4)), mes: Number(hoy.slice(5, 7)), quincena: Number(hoy.slice(8, 10)) > 15 ? 2 : 1 };
  }
}

export default async function PrenominaPage() {
  let filas: IPrenominaFila[];
  let filtro: IFiltroPrenomina;
  let catalogos: ICatalogos;
  let frecuencias: string[];
  let empleados: IEmpleadoResumen[];
  try {
    filtro = await filtroInicial();
    [filas, catalogos, frecuencias, empleados] = await Promise.all([getPrenomina(filtro), getCatalogos(), getFrecuenciasPago(), getEmpleadosResumen()]);
  } catch (e) {
    unstable_rethrow(e);
    return <ErrorCarga recurso="la prenómina" detalle={(e as Error).message} />;
  }
  return (
    <PrenominaManager
      demo={modoDemo()}
      initialData={filas}
      filtroInicial={filtro}
      unidades={catalogos.unidades}
      areas={catalogos.areas}
      cargos={catalogos.cargos}
      frecuencias={frecuencias}
      empleados={recortarEmpleados(empleados, CAMPOS_BUSQUEDA)}
    />
  );
}
