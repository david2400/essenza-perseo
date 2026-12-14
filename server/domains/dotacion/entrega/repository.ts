import "server-only";

import { empleadoPorId } from "@/server/demo/base";
import { ENTREGAS_DOTACION, TALLAS_EMPLEADOS } from "@/server/demo/dotacion";
import { REGISTROS } from "@/server/demo/registros";
import { ServerApiError } from "@/server/lib/types";
import type { IContabilizacionDotacion, IEntregaDotacion } from "./types";

const entregas = [...ENTREGAS_DOTACION];
const estados = new Map<string, IContabilizacionDotacion["estado"]>([["2026-10", "Enviado a Siesa"]]);
const valorDotacion = (nombre: string) => Number((REGISTROS.dotaciones.find((d) => d.nombre === nombre) as { valor?: number } | undefined)?.valor ?? 0);

/** Asignación y entrega de dotación a empleados, y su contabilización mensual. */
export const entregaDotacionRepository = {
  async list(): Promise<IEntregaDotacion[]> {
    return [...entregas].sort((a, b) => a.estado.localeCompare(b.estado) || a.nombre.localeCompare(b.nombre));
  },
  /** Genera la asignación para quienes reciben dotación y no tienen una pendiente. */
  async generar(dotacion: string, cantidad: number): Promise<IEntregaDotacion[]> {
    const pendientes = new Set(entregas.filter((e) => e.estado !== "Entregada").map((e) => e.empleadoId));
    const nuevos = TALLAS_EMPLEADOS.filter((t) => t.recibeDotacion && t.dotacion === dotacion && !pendientes.has(t.empleadoId));
    if (!nuevos.length) throw new ServerApiError({ message: `No hay empleados sin asignación pendiente para ${dotacion}.`, status: 404 });
    let id = Math.max(...entregas.map((e) => e.id));
    const creados = nuevos.map((t) => ({ id: ++id, empleadoId: t.empleadoId, cedula: t.cedula, nombre: t.nombre, area: t.area, dotacion, cantidad, entregado: 0, fechaEntrega: null, estado: "Pendiente" as const }));
    entregas.push(...creados);
    return creados;
  },
  async entregar(id: number, cantidad: number, fecha: string): Promise<IEntregaDotacion> {
    const e = entregas.find((x) => x.id === id);
    if (!e) throw new ServerApiError({ message: "La asignación no existe.", status: 404 });
    if (cantidad <= 0 || e.entregado + cantidad > e.cantidad) throw new ServerApiError({ message: `Solo quedan ${e.cantidad - e.entregado} por entregar.`, status: 400 });
    e.entregado += cantidad;
    e.fechaEntrega = fecha;
    e.estado = e.entregado === e.cantidad ? "Entregada" : "Parcial";
    return e;
  },
  async contabilizacion(anio: number, mes: number): Promise<IContabilizacionDotacion> {
    const p = `${anio}-${String(mes).padStart(2, "0")}`;
    const lineas = entregas
      .filter((e) => e.fechaEntrega?.startsWith(p) && e.entregado > 0)
      .map((e, i) => {
        const emp = empleadoPorId(e.empleadoId);
        return { id: i + 1, cedula: e.cedula, nombre: e.nombre, centro: emp?.centro ?? "", subcentro: emp?.subcentro ?? "", cuenta: "510551", descripcion: `Dotación ${e.dotacion}`, valor: Math.round((valorDotacion(e.dotacion) * e.entregado) / e.cantidad), fuente: "DT" };
      });
    return { anio, mes, estado: estados.get(p) ?? "Sin contabilizar", lineas };
  },
  async contabilizar(anio: number, mes: number): Promise<IContabilizacionDotacion> {
    const c = await this.contabilizacion(anio, mes);
    if (!c.lineas.length) throw new ServerApiError({ message: "No hay entregas de dotación en el mes.", status: 404 });
    if (c.estado !== "Sin contabilizar") throw new ServerApiError({ message: `El mes ya está ${c.estado.toLowerCase()}.`, status: 409 });
    estados.set(`${anio}-${String(mes).padStart(2, "0")}`, "Contabilizado");
    return { ...c, estado: "Contabilizado" };
  },
  async pasarASiesa(anio: number, mes: number): Promise<IContabilizacionDotacion> {
    const c = await this.contabilizacion(anio, mes);
    if (c.estado !== "Contabilizado") throw new ServerApiError({ message: "Primero contabilice la dotación del mes.", status: 409 });
    estados.set(`${anio}-${String(mes).padStart(2, "0")}`, "Enviado a Siesa");
    return { ...c, estado: "Enviado a Siesa" };
  },
};
