import "server-only";

import { EMPLEADOS } from "@/server/demo/base";
import { COSTO_MENSUAL } from "@/server/demo/nomina";
import { actualizacionRepository } from "@/server/domains/gestion-humana/actualizaciones/repository";
import { aspiranteRepository } from "@/server/domains/gestion-humana/aspirantes/repository";
import { contratoRepository } from "@/server/domains/gestion-humana/contratos/repository";
import { periodoRepository } from "@/server/domains/nomina/periodos/repository";
import { hoyColombia } from "@/components/perseo/formato";
import { modoDemo } from "@/server/lib/fuente-datos";
import type { Dto } from "@/server/lib/perseo-catalogos";
import { perseoFetch } from "@/server/lib/server-fetch";
import { ServerApiError } from "@/server/lib/types";
import type { IResumenInicio } from "./types";

const HOY_DEMO = "2026-12-14";

type Cifras = Pick<IResumenInicio, "activos" | "ingresosMes" | "documentosExtranjeros" | "costoMensual">;

const sumarDias = (iso: string, dias: number) => new Date(Date.parse(`${iso}T00:00:00Z`) + dias * 86_400_000).toISOString().slice(0, 10);

/** Conteos de empleados y costo asentado de los últimos seis meses. */
async function cifras(mes: string): Promise<Cifras> {
  if (modoDemo()) {
    return {
      activos: EMPLEADOS.filter((e) => e.estado === "Activo").length,
      ingresosMes: EMPLEADOS.filter((e) => e.fechaIngreso.startsWith(mes)).length,
      documentosExtranjeros: EMPLEADOS.filter((e) => e.estado === "Activo" && e.tipoDocumento !== "CC").length,
      costoMensual: COSTO_MENSUAL.map((c) => ({ mes: c.mes, devengado: c.devengado })),
    };
  }
  const r = await perseoFetch.get<Dto>("/payroll/home-summary");
  return {
    activos: Number(r.active_employees ?? 0),
    ingresosMes: Number(r.hires_this_month ?? 0),
    documentosExtranjeros: Number(r.foreign_documents ?? 0),
    costoMensual: ((r.monthly_cost ?? []) as Dto[]).map((c) => ({ mes: Number(c.month), devengado: Number(c.earned ?? 0) })),
  };
}

/** Sin periodos creados el resto del resumen sigue siendo útil. */
async function periodoActual() {
  try {
    return await periodoRepository.actual();
  } catch (e) {
    if (e instanceof ServerApiError && e.status === 404) return null;
    throw e;
  }
}

/** Resumen de la página de inicio a partir de los demás repositorios. */
export const resumenRepository = {
  async obtener(): Promise<IResumenInicio> {
    const hoy = modoDemo() ? HOY_DEMO : hoyColombia();
    const mes = hoy.slice(0, 7);
    const en30 = sumarDias(hoy, 30);
    const [numeros, contratos, actualizaciones, aspirantes, periodo] = await Promise.all([
      cifras(mes),
      contratoRepository.list(),
      actualizacionRepository.list(),
      aspiranteRepository.list(),
      periodoActual(),
    ]);
    return {
      ...numeros,
      retirosMes: contratos.filter((c) => c.estado === "R" && (c.fechaRetiro ?? "").startsWith(mes)).length,
      contratosPorVencer: contratos.filter((c) => c.estado === "A" && c.fechaFin && c.fechaFin >= hoy && c.fechaFin <= en30).length,
      periodo,
      pendientes: [
        { texto: "Actualizaciones de datos por aprobar", cantidad: actualizaciones.length, href: "/gestion-humana/actualizacion-datos" },
        { texto: "Aspirantes nuevos por revisar", cantidad: aspirantes.filter((a) => a.estado === "Nuevo").length, href: "/gestion-humana/aspirantes" },
        { texto: "Contratos en proceso de retiro por liquidar", cantidad: contratos.filter((c) => c.estado === "X").length, href: "/nomina/liquidacion" },
      ],
    };
  },
};
