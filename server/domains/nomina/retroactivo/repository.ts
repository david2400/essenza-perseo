import "server-only";

import { ACTIVOS } from "@/server/demo/base";
import { ServerApiError } from "@/server/lib/types";
import type { IRetroactivoFila, IRetroactivoForm } from "./types";

/** Ajuste de salario y retroactivo (Retroactivo del PHP). */
function calcular(f: IRetroactivoForm): IRetroactivoFila[] {
  if (!f.desde) throw new ServerApiError({ message: "Indique desde cuándo aplica el ajuste.", status: 400 });
  if (!(f.valor > 0)) throw new ServerApiError({ message: "El valor del ajuste debe ser mayor que cero.", status: 400 });
  const meses = Math.max(0, 12 - Number(f.desde.slice(5, 7)) + 1);
  return ACTIVOS.filter((e) => (!f.unidad || e.unidad === f.unidad) && (!f.tipoContrato || e.tipoContrato === f.tipoContrato)).map((e) => {
    const nuevo = f.tipo === "porcentaje" ? Math.round((e.salario * (1 + f.valor / 100)) / 100) * 100 : e.salario + f.valor;
    return { empleadoId: e.id, cedula: e.cedula, nombre: e.nombre, cargo: e.cargo, salarioAnterior: e.salario, salarioNuevo: nuevo, meses, retroactivo: (nuevo - e.salario) * meses };
  });
}

export const retroactivoRepository = {
  async previsualizar(f: IRetroactivoForm) {
    return calcular(f);
  },
  async aplicar(f: IRetroactivoForm): Promise<number> {
    return calcular(f).length;
  },
};
