import "server-only";

import { perseoFetch } from "@/server/lib/server-fetch";
import { txt, type Dto } from "@/server/lib/perseo-catalogos";
import type { IFiltroHorasEjecucion, IReporteHorasEjecucion } from "./types";

const n = (v: unknown) => Number(v ?? 0);

/** ReporteHoras del PHP: programación contra ejecución de la unidad Salud. */
export const horasEjecucionPerseo = {
  async obtener(f: IFiltroHorasEjecucion): Promise<IReporteHorasEjecucion> {
    const tipo = `${f.agrupar}${f.medida === "valor" ? 1 : 2}`;
    const r = await perseoFetch.get<Dto>("/payroll/reports/hours-execution", { params: { year: f.anio, month: f.mes, type: tipo } });
    return {
      titulo: txt(r.title),
      ejeY: txt(r.y_axis),
      conceptos: ((r.concepts as unknown[] | undefined) ?? []).map((c) => txt(c)),
      grupos: ((r.groups as Dto[] | undefined) ?? []).map((g) => ({
        grupo: txt(g.group).trim(),
        nombre: txt(g.group_name).trim(),
        ejecutado: n(g.executed),
        programado: n(g.budgeted),
        porcentaje: g.percentage === null || g.percentage === undefined ? null : n(g.percentage),
        conceptos: ((g.concepts as Dto[] | undefined) ?? []).map((c) => ({ concepto: txt(c.concept).trim(), ejecutado: n(c.executed), programado: n(c.budgeted) })),
      })),
    };
  },
};
