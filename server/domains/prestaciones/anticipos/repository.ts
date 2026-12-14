import "server-only";

import { ACTIVOS } from "@/server/demo/base";
import { ANTICIPOS, CESANTIAS } from "@/server/demo/prestaciones";
import { ServerApiError } from "@/server/lib/types";
import type { IAnticipo, IAnticipoForm, ISaldoCesantias } from "./types";

/** Anticipos de cesantías y saldos disponibles por funcionario. */
let anticipos: IAnticipo[] = [...ANTICIPOS];

async function saldo(empleadoId: number): Promise<ISaldoCesantias> {
  const c = CESANTIAS.find((x) => x.empleadoId === empleadoId);
  if (!c) throw new ServerApiError({ message: "El funcionario no causa cesantías (aprendiz, externo o sin contrato activo).", status: 409 });
  const saldoAnteriorCesantias = Math.round(c.salarioBase * 1.6);
  const saldoAnteriorIntereses = 0;
  const pagados = anticipos.filter((a) => a.empleadoId === empleadoId && a.estado !== "Solicitado").reduce((s, a) => s + a.valor, 0);
  return { empleadoId, saldoAnteriorCesantias, saldoAnteriorIntereses, cesantiasPeriodo: c.cesantias, interesesPeriodo: c.intereses, anticipos: pagados, disponible: saldoAnteriorCesantias + c.cesantias - pagados };
}

export const anticipoRepository = {
  async list(): Promise<IAnticipo[]> {
    return anticipos;
  },
  saldo,
  async registrar(f: IAnticipoForm): Promise<IAnticipo> {
    const e = ACTIVOS.find((x) => x.id === f.empleadoId);
    if (!e) throw new ServerApiError({ message: "Seleccione un funcionario activo.", status: 400 });
    const s = await saldo(f.empleadoId);
    if (!(f.valor > 0)) throw new ServerApiError({ message: "El valor del anticipo debe ser mayor que cero.", status: 400 });
    if (f.valor > s.disponible) throw new ServerApiError({ message: "El valor del anticipo supera el saldo disponible.", status: 409 });
    const nuevo: IAnticipo = { ...f, id: Math.max(0, ...anticipos.map((a) => a.id)) + 1, cedula: e.cedula, nombre: e.nombre, estado: "Solicitado" };
    anticipos = [nuevo, ...anticipos];
    return nuevo;
  },
};
