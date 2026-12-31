/** @format */

import type { Metadata } from "next";
import { unstable_rethrow } from "next/navigation";
import { ErrorCarga } from "@/modules/shared";
import { modoDemo } from "@/server/lib/fuente-datos";
import { getRegistrosVarios, registrosEsDemo, type Registro } from "@/server/domains/tablas/registros";
import { getPermisosCentro, type IPermisoCentro } from "@/server/domains/contabilidad/centros-usuario";
import { getCentrosContables, type ICentroContable } from "@/server/domains/contabilidad/catalogos";
import { getEmpleadosResumen, type IEmpleadoResumen, recortarEmpleados, CAMPOS_BUSQUEDA } from "@/server/domains/gestion-humana/empleados";
import { CentrosUsuarioManager } from "@/modules/contabilidad/centros-usuario";

export const metadata: Metadata = { title: "Centros contables por usuario" };

export default async function CentrosUsuarioPage() {
  let datos: Record<"centros" | "subcentros", Registro[]>;
  let permisos: IPermisoCentro[];
  let centros: ICentroContable[];
  let empleados: IEmpleadoResumen[];
  try {
    [datos, permisos, centros, empleados] = await Promise.all([getRegistrosVarios(["centros", "subcentros"] as const), getPermisosCentro(), getCentrosContables(), getEmpleadosResumen()]);
  } catch (e) {
    unstable_rethrow(e);
    return <ErrorCarga recurso="los centros por usuario" detalle={(e as Error).message} />;
  }
  return (
    <CentrosUsuarioManager
      datos={datos}
      permisos={permisos}
      centros={centros}
      empleados={recortarEmpleados(empleados, CAMPOS_BUSQUEDA)}
      demo={modoDemo() || registrosEsDemo(["centros", "subcentros"])}
    />
  );
}
