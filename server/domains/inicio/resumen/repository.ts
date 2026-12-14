import "server-only";

import { EMPLEADOS } from "@/server/demo/base";
import { COSTO_MENSUAL } from "@/server/demo/nomina";
import { actualizacionRepository } from "@/server/domains/gestion-humana/actualizaciones/repository";
import { aspiranteRepository } from "@/server/domains/gestion-humana/aspirantes/repository";
import { contratoRepository } from "@/server/domains/gestion-humana/contratos/repository";
import { periodoRepository } from "@/server/domains/nomina/periodos/repository";
import type { IResumenInicio } from "./types";

const HOY = "2026-12-14";
const en30 = "2027-01-13";

/** Resumen de la página de inicio a partir de los demás repositorios. */
export const resumenRepository = {
  async obtener(): Promise<IResumenInicio> {
    const [contratos, actualizaciones, aspirantes, periodo] = await Promise.all([
      contratoRepository.list(),
      actualizacionRepository.list(),
      aspiranteRepository.list(),
      periodoRepository.actual(),
    ]);
    return {
      activos: EMPLEADOS.filter((e) => e.estado === "Activo").length,
      ingresosMes: EMPLEADOS.filter((e) => e.fechaIngreso.startsWith("2026-12")).length,
      retirosMes: contratos.filter((c) => c.estado === "R" && (c.fechaRetiro ?? "").startsWith("2026-1")).length,
      contratosPorVencer: contratos.filter((c) => c.estado === "A" && c.fechaFin && c.fechaFin >= HOY && c.fechaFin <= en30).length,
      documentosExtranjeros: EMPLEADOS.filter((e) => e.estado === "Activo" && e.tipoDocumento !== "CC").length,
      periodo,
      pendientes: [
        { texto: "Actualizaciones de datos por aprobar", cantidad: actualizaciones.filter((a) => a.estado === "Pendiente").length, href: "/gestion-humana/actualizacion-datos" },
        { texto: "Aspirantes nuevos por revisar", cantidad: aspirantes.filter((a) => a.estado === "Nuevo").length, href: "/gestion-humana/aspirantes" },
        { texto: "Contratos en proceso de retiro por liquidar", cantidad: contratos.filter((c) => c.estado === "X").length, href: "/nomina/liquidacion" },
      ],
      costoMensual: COSTO_MENSUAL.map((c) => ({ mes: c.mes, devengado: c.devengado })),
    };
  },
};
