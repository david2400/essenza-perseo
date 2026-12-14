import "server-only";

import { ACTIVOS } from "@/server/demo/base";
import { CREDITOS_ESTUDIO } from "@/server/demo/nomina";
import { ServerApiError } from "@/server/lib/types";
import type { ICreditoEstudio, ICuotaCredito } from "./types";

/** Créditos de estudio con su plan de amortización (CreditoEstudio del PHP). */
let creditos: ICreditoEstudio[] = [...CREDITOS_ESTUDIO];
const pad = (n: number) => String(n).padStart(2, "0");

function plan(valor: number, tasa: number, plazo: number, inicio: string): ICuotaCredito[] {
  const i = tasa / 100;
  const cuota = i === 0 ? valor / plazo : (valor * i) / (1 - Math.pow(1 + i, -plazo));
  let saldo = valor;
  const [a, m] = inicio.split("-").map(Number) as [number, number];
  return Array.from({ length: plazo }, (_, n) => {
    const interes = Math.round(saldo * i);
    const capital = Math.round(cuota - interes);
    saldo = Math.max(0, saldo - capital);
    const mes = ((m - 1 + n) % 12) + 1;
    return { nro: n + 1, tipo: "Cuota", fecha: `${a + Math.floor((m - 1 + n) / 12)}-${pad(mes)}-${mes === 2 ? "28" : "30"}`, cuota: capital, interes, total: capital + interes, saldo, estado: "Pendiente" };
  });
}

export const creditoRepository = {
  async list(): Promise<ICreditoEstudio[]> {
    return creditos;
  },
  async crear(f: Pick<ICreditoEstudio, "empleadoId" | "programa" | "valor" | "tasa" | "plazo" | "fechaInicio" | "frecuencia">): Promise<ICreditoEstudio> {
    const e = ACTIVOS.find((x) => x.id === f.empleadoId);
    if (!e) throw new ServerApiError({ message: "Seleccione un empleado activo.", status: 400 });
    if (!(f.valor > 0) || !(f.plazo > 0)) throw new ServerApiError({ message: "Valor y plazo deben ser mayores que cero.", status: 400 });
    const nuevo: ICreditoEstudio = { ...f, id: Math.max(0, ...creditos.map((c) => c.id)) + 1, cedula: e.cedula, nombre: e.nombre, saldo: f.valor, estado: "Vigente", cuotas: plan(f.valor, f.tasa, f.plazo, f.fechaInicio) };
    creditos = [nuevo, ...creditos];
    return nuevo;
  },
};
