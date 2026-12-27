import "server-only";

import { cache } from "react";
import { perseoFetch } from "@/server/lib/server-fetch";
import { txt, type Dto } from "@/server/lib/perseo-catalogos";
import { ServerApiError } from "@/server/lib/types";
import type { EstadoPeriodo, IPeriodo, IResultadoCalculo } from "./types";

/**
 * Periodos de nómina contra `/api/payroll/periods` (máquina de estados de perseo_java) y los totales
 * de `/api/payroll/reporting/periods/{id}/summary`.
 */
const ESTADO: Record<string, EstadoPeriodo> = {
  ABIERTO: "Abierto",
  EN_PRELIQUIDACION: "Precalculado",
  CALCULADO: "Calculado",
  EN_VALIDACION: "Validado",
  APROBADO: "Aprobado",
  PAGADO: "Pagado",
  CERRADO: "Cerrado",
  ANULADO: "Anulado",
};
/** Transición que lleva cada estado al siguiente del flujo. */
const SIGUIENTE: Partial<Record<EstadoPeriodo, string>> = {
  Abierto: "precalculate",
  Precalculado: "calculate",
  Calculado: "validate",
  Validado: "approve",
  Aprobado: "pay",
  Pagado: "close",
};
const pad = (n: number) => String(n).padStart(2, "0");

const resumen = cache(async (id: number): Promise<Dto | null> => {
  try {
    return await perseoFetch.get<Dto>(`/payroll/reporting/periods/${id}/summary`);
  } catch {
    // Un periodo sin liquidaciones no tiene resumen: se muestran totales en cero.
    return null;
  }
});

async function aPeriodo(p: Dto): Promise<IPeriodo> {
  const anio = Number(p.year);
  const mes = Number(p.month);
  const quincenal = p.period_type === "QUINCENAL";
  const quincena: 1 | 2 = quincenal && Number(txt(p.start_date).slice(8, 10)) > 15 ? 2 : 1;
  const r = await resumen(p.id as number);
  return {
    id: p.id as number,
    anio,
    mes,
    quincena,
    nombre: quincenal ? `${anio}-${pad(mes)} Q${quincena}` : `${anio}-${pad(mes)}`,
    frecuencia: quincenal ? "Quincenal" : "Mensual",
    fechaInicio: txt(p.start_date).slice(0, 10),
    fechaFin: txt(p.end_date).slice(0, 10),
    empleados: Number(r?.settlement_count ?? 0),
    devengado: Number(r?.total_gross_earnings ?? 0),
    deducido: Number(r?.total_deductions ?? 0),
    neto: Number(r?.total_net_pay ?? 0),
    estado: ESTADO[txt(p.status)] ?? "Abierto",
  };
}

const ordenar = (ps: IPeriodo[]) => ps.sort((a, b) => b.fechaInicio.localeCompare(a.fechaInicio));

const nulo = (v: unknown) => (v === null || v === undefined ? null : Number(v));

export const periodoPerseo = {
  async vistaPrevia(id: number): Promise<IResultadoCalculo[]> {
    const r = await perseoFetch.post<Dto[]>(`/payroll/calculations/periods/${id}/preview`);
    return r.map((c) => ({
      contratoId: Number(c.contract_id),
      empleadoId: Number(c.employee_id),
      devengado: Number(c.total_devengado ?? 0),
      deducciones: Number(c.total_deducciones ?? 0),
      aportesEmpresa: Number(c.total_aportes_empresa ?? 0),
      provisiones: Number(c.total_provisiones ?? 0),
      neto: Number(c.neto_a_pagar ?? 0),
      lineas: ((c.lines as Dto[]) ?? []).map((l) => ({
        conceptoId: Number(l.concept_id),
        concepto: txt(l.concept_code),
        tipo: txt(l.concept_type),
        fase: txt(l.phase),
        cantidad: nulo(l.quantity),
        base: nulo(l.base),
        tasa: nulo(l.rate),
        valor: Number(l.value ?? 0),
        referencia: txt(l.calculation_reference),
      })),
    }));
  },
  async list(): Promise<IPeriodo[]> {
    return ordenar(await Promise.all((await perseoFetch.get<Dto[]>("/payroll/periods")).map(aPeriodo)));
  },
  async actual(): Promise<IPeriodo> {
    const ps = await periodoPerseo.list();
    const abiertos = ps.filter((p) => !["Cerrado", "Anulado"].includes(p.estado));
    const p = abiertos[abiertos.length - 1] ?? ps[0];
    if (!p) throw new ServerApiError({ message: "No hay periodos de nómina creados.", status: 404 });
    return p;
  },
  async avanzar(id: number): Promise<IPeriodo> {
    const p = await aPeriodo(await perseoFetch.get<Dto>(`/payroll/periods/${id}`));
    const accion = SIGUIENTE[p.estado];
    if (!accion) throw new ServerApiError({ message: `El periodo está ${p.estado.toLowerCase()} y no admite más cambios.`, status: 409 });
    return aPeriodo(await perseoFetch.post<Dto>(`/payroll/periods/${id}/${accion}`, {}));
  },
  async anular(id: number, motivo?: string): Promise<IPeriodo> {
    return aPeriodo(await perseoFetch.post<Dto>(`/payroll/periods/${id}/void`, { reason: motivo ?? null }));
  },
};
