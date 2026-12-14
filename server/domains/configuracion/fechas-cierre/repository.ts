import "server-only";

import { fechasDe } from "@/server/demo/configuracion";
import { ServerApiError } from "@/server/lib/types";
import type { IFechaCierre } from "./types";

/** Fechas de corte de cada periodo quincenal. */
const datos = new Map<number, IFechaCierre[]>([
  [2026, fechasDe(2026, 23)],
  [2025, fechasDe(2025, 24)],
]);

export const fechaCierreRepository = {
  async anios(): Promise<number[]> {
    return [...datos.keys()].sort((a, b) => b - a);
  },
  async list(anio: number): Promise<IFechaCierre[]> {
    return datos.get(anio) ?? [];
  },
  async guardar(anio: number, fechas: IFechaCierre[]): Promise<IFechaCierre[]> {
    const actual = datos.get(anio);
    if (!actual) throw new ServerApiError({ message: `No existen fechas para ${anio}.`, status: 404 });
    for (const f of fechas) {
      if (f.finCorte < f.inicioCorte) throw new ServerApiError({ message: `La fecha fin del periodo ${f.mes}-Q${f.quincena} es menor que la de inicio.`, status: 400 });
      const previo = actual.find((x) => x.mes === f.mes && x.quincena === f.quincena);
      if (previo?.estado === "Cerrado" && (previo.inicioCorte !== f.inicioCorte || previo.finCorte !== f.finCorte))
        throw new ServerApiError({ message: `El periodo ${f.mes}-Q${f.quincena} está cerrado y no se puede modificar.`, status: 409 });
    }
    datos.set(anio, fechas);
    return fechas;
  },
  async copiarAnterior(anio: number): Promise<IFechaCierre[]> {
    if (datos.has(anio)) throw new ServerApiError({ message: `Ya existen fechas para ${anio}.`, status: 409 });
    if (!datos.has(anio - 1)) throw new ServerApiError({ message: `No existen fechas de ${anio - 1} para copiar.`, status: 404 });
    const f = fechasDe(anio, 0);
    datos.set(anio, f);
    return f;
  },
};
