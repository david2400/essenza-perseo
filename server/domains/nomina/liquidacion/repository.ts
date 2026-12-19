import "server-only";

import { EMPLEADOS } from "@/server/demo/base";
import { contratoRepository } from "@/server/domains/gestion-humana/contratos/repository";
import { ServerApiError } from "@/server/lib/types";
import { modoDemo } from "@/server/lib/fuente-datos";
import { perseoFetch } from "@/server/lib/server-fetch";
import { empleadoRepository } from "@/server/domains/gestion-humana/empleados/repository";
import { liquidar } from "./calculo";
import type { ILiquidacion, ISimulacion, ISimulacionForm } from "./types";

/**
 * Liquidación definitiva de contratos retirados o en proceso de retiro (Liquidacion_controller).
 * Con perseo_java: generar = POST /api/payroll/final-settlements/{empleado}/generate y asentar = /post.
 * perseo_java aún no expone una consulta del detalle ni del paso en que va la liquidación definitiva,
 * por eso los valores mostrados son la estimación local (calculo.ts) y el estado se recuerda en memoria.
 */
const estados = new Map<number, ILiquidacion["estado"]>();

async function construir(contratoId: number): Promise<ILiquidacion> {
  const c = (await contratoRepository.list()).find((x) => x.id === contratoId);
  if (!c) throw new ServerApiError({ message: "El contrato no existe.", status: 404 });
  const fechaIngreso = modoDemo() ? EMPLEADOS.find((x) => x.id === c.empleadoId)!.fechaIngreso : c.fechaInicio;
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
    }
    estados.set(contratoId, l.estado === "Simulada" ? "Generada" : "Asentada");
    return construir(contratoId);
  },
  async simular(f: ISimulacionForm): Promise<ISimulacion> {
    const e = modoDemo() ? EMPLEADOS.find((x) => x.id === f.empleadoId) : await empleadoRepository.getById(f.empleadoId).catch(() => undefined);
    if (!e) throw new ServerApiError({ message: "Seleccione un empleado.", status: 400 });
    if (!f.fechaRetiro || f.fechaRetiro < e.fechaIngreso) throw new ServerApiError({ message: "La fecha de retiro debe ser posterior al ingreso.", status: 400 });
    return liquidar({ salario: e.salario, fechaIngreso: e.fechaIngreso, fechaRetiro: f.fechaRetiro, tipoContrato: e.tipoContrato, justaCausa: f.justaCausa, indemnizacion: f.indemnizacion, salarioVariable: f.salarioVariable }).simulacion;
  },
};
