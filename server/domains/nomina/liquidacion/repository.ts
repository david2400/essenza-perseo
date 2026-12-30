import "server-only";

import { EMPLEADOS } from "@/server/demo/base";
import { contratoRepository } from "@/server/domains/gestion-humana/contratos/repository";
import { ServerApiError } from "@/server/lib/types";
import { modoDemo } from "@/server/lib/fuente-datos";
import { perseoFetch } from "@/server/lib/server-fetch";
import { txt, type Dto } from "@/server/lib/perseo-catalogos";
import { empleadoRepository } from "@/server/domains/gestion-humana/empleados/repository";
import { liquidar } from "./calculo";
import type { IIndemnizacionForm, ILiquidacion, ISimulacion, ISimulacionForm } from "./types";

/**
 * Liquidación definitiva de contratos retirados o en proceso de retiro (Liquidacion_controller).
 * Con perseo_java: generar = POST /api/payroll/final-settlements/{empleado}/generate y asentar = /post.
 * El paso y los valores se leen de GET .../contracts/{contrato}: lo que Perseo generó o asentó, sin estimarlo aquí.
 * Solo los datos de ejemplo usan calculo.ts y recuerdan el estado en memoria.
 */
const estados = new Map<number, ILiquidacion["estado"]>();

/** ClaseLiq del PHP. */
const CLASES: [string, string][] = [["N", "Nómina del periodo"], ["V", "Vacaciones"], ["P", "Primas"], ["C", "Cesantías e intereses"]];

async function consultar(contratoId: number): Promise<ILiquidacion> {
  const c = (await contratoRepository.list()).find((x) => x.id === contratoId);
  if (!c) throw new ServerApiError({ message: "El contrato no existe.", status: 404 });
  const r = await perseoFetch.get<Dto>(`/payroll/final-settlements/${c.empleadoId}/contracts/${contratoId}`);
  const lineas = ((r.lines ?? []) as Dto[]).map((l, i) => ({
    id: String(i),
    clase: txt(l.settlement_class),
    concepto: txt(l.concept_name),
    dias: Number(l.quantity ?? 0),
    base: Number(l.base_salary ?? 0),
    devengado: Number(l.earned ?? 0),
    deducido: Number(l.deducted ?? 0),
  }));
  const item = (l: (typeof lineas)[number], valor: number) => ({ id: l.id, concepto: l.concepto, dias: l.dias, base: l.base, valor });
  const pagos = lineas.filter((l) => l.devengado !== 0);
  const otras = pagos.filter((l) => !CLASES.some(([k]) => k === l.clase));
  const paso = Number(r.step ?? 0);
  return {
    contratoId: c.id,
    empleadoId: c.empleadoId,
    nombre: c.empleado,
    cedula: c.cedula,
    cargo: c.cargo,
    tipoContrato: c.tipo,
    fechaIngreso: c.fechaInicio,
    fechaRetiro: txt(r.retirement_date).slice(0, 10) || c.fechaRetiro || "",
    motivoRetiro: c.motivoRetiro ?? "Pendiente de retiro",
    diasLaborados: Number(r.days_worked360 ?? 0),
    salario: c.salario,
    secciones: [...CLASES.map(([k, titulo]) => ({ titulo, items: pagos.filter((l) => l.clase === k) })), { titulo: "Otros pagos", items: otras }]
      .filter((x) => x.items.length > 0)
      .map((x) => ({ titulo: x.titulo, items: x.items.map((l) => item(l, l.devengado)) })),
    deducciones: lineas.filter((l) => l.deducido !== 0).map((l) => item(l, l.deducido)),
    total: Number(r.net_pay ?? 0),
    estado: paso >= 4 ? "Asentada" : paso >= 2 ? "Generada" : "Simulada",
    indemnizacion: r.indemnity === "S" || r.indemnity === "N" ? r.indemnity : null,
    valorIndemnizacion: r.indemnity_amount == null ? null : Number(r.indemnity_amount),
    indemnizacionIncluida: r.indemnity_included === true,
  };
}

async function construir(contratoId: number): Promise<ILiquidacion> {
  if (!modoDemo()) return consultar(contratoId);
  const c = (await contratoRepository.list()).find((x) => x.id === contratoId);
  if (!c) throw new ServerApiError({ message: "El contrato no existe.", status: 404 });
  const fechaIngreso = EMPLEADOS.find((x) => x.id === c.empleadoId)!.fechaIngreso;
  const fechaRetiro = c.fechaRetiro ?? "2026-12-15";
  const justa = /justa causa/.test(c.motivoRetiro ?? "") && !/sin justa/.test(c.motivoRetiro ?? "");
  const { items, simulacion } = liquidar({ salario: c.salario, fechaIngreso: c.fechaInicio, fechaRetiro, tipoContrato: c.tipo, justaCausa: justa, indemnizacion: /sin justa causa/.test(c.motivoRetiro ?? "") });
  const salud = Math.round(items.vacaciones.valor * 0.04);
  const pension = Math.round(items.vacaciones.valor * 0.04);
  const deducciones = [
    { concepto: "Aporte salud sobre vacaciones", dias: 0, base: items.vacaciones.valor, valor: salud },
    { concepto: "Aporte pensión sobre vacaciones", dias: 0, base: items.vacaciones.valor, valor: pension },
  ];
  return {
    contratoId: c.id,
    empleadoId: c.empleadoId,
    nombre: c.empleado,
    cedula: c.cedula,
    cargo: c.cargo,
    tipoContrato: c.tipo,
    fechaIngreso,
    fechaRetiro,
    motivoRetiro: c.motivoRetiro ?? "Pendiente de retiro",
    diasLaborados: simulacion.dias,
    salario: c.salario,
    secciones: [
      { titulo: "Indemnización", items: [items.indemnizacion] },
      { titulo: "Vacaciones", items: [items.vacaciones] },
      { titulo: "Primas", items: [items.prima] },
      { titulo: "Cesantías e intereses", items: [items.cesantias, items.intereses] },
    ],
    deducciones,
    total: simulacion.total - salud - pension,
    estado: estados.get(c.id) ?? "Simulada",
  };
}

export const liquidacionRepository = {
  /** Contratos que se pueden liquidar: retirados (R) o en proceso de retiro (X). */
  async pendientes() {
    return (await contratoRepository.list()).filter((c) => c.estado === "X" || (c.estado === "R" && (c.fechaRetiro ?? "") >= "2026-01-01"));
  },
  async detalle(contratoId: number) {
    return construir(contratoId);
  },
  async avanzar(contratoId: number): Promise<ILiquidacion> {
    const l = await construir(contratoId);
    if (l.estado === "Asentada") throw new ServerApiError({ message: "La liquidación ya está asentada.", status: 409 });
    if (!modoDemo()) {
      await perseoFetch.post(`/payroll/final-settlements/${l.empleadoId}/${l.estado === "Simulada" ? "generate" : "post"}`);
      return consultar(contratoId);
    }
    estados.set(contratoId, l.estado === "Simulada" ? "Generada" : "Asentada");
    return construir(contratoId);
  },
  /** Vuelve a generar una liquidación que aún no se asienta. */
  async regenerar(contratoId: number): Promise<ILiquidacion> {
    const l = await construir(contratoId);
    if (l.estado === "Asentada") throw new ServerApiError({ message: "La liquidación ya está asentada.", status: 409 });
    if (!modoDemo()) await perseoFetch.post(`/payroll/final-settlements/${l.empleadoId}/generate`);
    return construir(contratoId);
  },
  /** Registra la decisión. Con indemnización Perseo crea la novedad 81; quien llama debe volver a generar, como el PHP. */
  async indemnizacion(contratoId: number, f: IIndemnizacionForm): Promise<ILiquidacion> {
    const l = await construir(contratoId);
    if (modoDemo()) throw new ServerApiError({ message: "No disponible con datos de ejemplo.", status: 409 });
    if (f.incluye && !(f.valor > 0)) throw new ServerApiError({ message: "Indique el valor de la indemnización.", status: 400 });
    await perseoFetch.put(`/payroll/final-settlements/${l.empleadoId}/indemnity`, f.incluye ? { indemnity: "S", amount: f.valor, observation: f.observacion.trim() || null } : { indemnity: "N" });
    return construir(contratoId);
  },
  async simular(f: ISimulacionForm): Promise<ISimulacion> {
    const e = modoDemo() ? EMPLEADOS.find((x) => x.id === f.empleadoId) : await empleadoRepository.getById(f.empleadoId).catch(() => undefined);
    if (!e) throw new ServerApiError({ message: "Seleccione un empleado.", status: 400 });
    if (!f.fechaRetiro || f.fechaRetiro < e.fechaIngreso) throw new ServerApiError({ message: "La fecha de retiro debe ser posterior al ingreso.", status: 400 });
    return liquidar({ salario: e.salario, fechaIngreso: e.fechaIngreso, fechaRetiro: f.fechaRetiro, tipoContrato: e.tipoContrato, justaCausa: f.justaCausa, indemnizacion: f.indemnizacion, salarioVariable: f.salarioVariable }).simulacion;
  },
};
