import "server-only";

import { azar, entre } from "@/server/demo/base";
import { modoDemo } from "@/server/lib/fuente-datos";
import { ServerApiError } from "@/server/lib/types";
import { horasEjecucionPerseo } from "./perseo";
import type { IFiltroHorasEjecucion, IReporteHorasEjecucion } from "./types";

const CONCEPTOS = ["Ordinarias", "Recargo nocturno", "Extra diurna", "Extra nocturna", "Dominical"];
const GRUPOS: Record<IFiltroHorasEjecucion["agrupar"], [string, string][]> = {
  area: [["IPS", "IPS Comfenalco"], ["URG", "Urgencias"], ["HOSP", "Hospitalización"], ["CIR", "Cirugía"]],
  servicio: [["010-1001", "010-1001"], ["010-1002", "010-1002"], ["010-1003", "010-1003"]],
  jefe: [["1094", "Jefe enfermería"], ["1095", "Coordinación médica"], ["1096", "Jefe cirugía"]],
};
/** Mismo cálculo de porcentaje que la vista del PHP con flag=1: tope 100, un decimal, nulo sin programación. */
const pct = (e: number, p: number) => (p ? Math.min(100, Math.round(((e * 100) / p - 100) * 10) / 10) : null);

export const horasEjecucionRepository = {
  async obtener(f: IFiltroHorasEjecucion): Promise<IReporteHorasEjecucion> {
    if (!Number.isInteger(f.anio) || f.anio < 2000 || !Number.isInteger(f.mes) || f.mes < 1 || f.mes > 12) throw new ServerApiError({ message: "Indique un año y un mes válidos.", status: 400 });
    if (!modoDemo()) return horasEjecucionPerseo.obtener(f);
    const r = azar(f.anio * 100 + f.mes + f.agrupar.length + (f.medida === "horas" ? 7 : 0));
    const factor = f.medida === "valor" ? 18_000 : 1;
    const grupos = GRUPOS[f.agrupar].map(([grupo, nombre]) => {
      const conceptos = CONCEPTOS.map((concepto) => {
        const programado = entre(r, 40, 900) * factor;
        return { concepto, programado, ejecutado: Math.round(programado * (0.8 + r() * 0.35)) };
      });
      const ejecutado = conceptos.reduce((s, c) => s + c.ejecutado, 0);
      const programado = conceptos.reduce((s, c) => s + c.programado, 0);
      return { grupo, nombre, ejecutado, programado, porcentaje: pct(ejecutado, programado), conceptos };
    });
    return { titulo: `Programación vs. ejecución por ${f.agrupar} (${f.medida})`, ejeY: f.medida === "valor" ? "Valor" : "Cantidad", conceptos: CONCEPTOS, grupos };
  },
};
