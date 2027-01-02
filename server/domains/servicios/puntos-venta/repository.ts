import "server-only";

import { CREDITOS_PUNTOS_VENTA, PUNTOS_VENTA } from "@/server/demo/servicios";
import { ServerApiError } from "@/server/lib/types";
import { modoDemo } from "@/server/lib/fuente-datos";
import { puntoVentaPerseo } from "./perseo";
import type { ICreditoPuntoVenta, IPuntoVenta, IPuntoVentaForm } from "./types";

const puntos = [...PUNTOS_VENTA];
const creditos = [...CREDITOS_PUNTOS_VENTA];

/** Puntos de venta (cajas) y los créditos a funcionarios que se descuentan por nómina. */
export const puntoVentaRepository = {
  async list(): Promise<IPuntoVenta[]> {
    if (!modoDemo()) return puntoVentaPerseo.list();
    return puntos;
  },
  async guardar(f: IPuntoVentaForm): Promise<IPuntoVenta> {
    if (!modoDemo()) return puntoVentaPerseo.guardar(f);
    if (puntos.some((p) => p.id !== f.id && p.caja.toLowerCase() === f.caja.trim().toLowerCase()))
      throw new ServerApiError({ message: `La caja ${f.caja} ya está asignada a otro punto de venta.`, status: 409 });
    const { variableClave: _variableClave, ...datos } = f;
    const previo = f.id ? puntos.find((p) => p.id === f.id) : undefined;
    if (previo) {
      Object.assign(previo, datos);
      return previo;
    }
    const p: IPuntoVenta = { ...datos, id: Math.max(0, ...puntos.map((x) => x.id)) + 1, estado: "A", ultimoPing: null, enLinea: false, ultimoCredito: null, cntCreditos: 0, vlrCreditos: 0 };
    puntos.push(p);
    return p;
  },
  async cambiarEstado(id: number, estado: "A" | "I"): Promise<void> {
    if (!modoDemo()) return puntoVentaPerseo.cambiarEstado();
    const p = puntos.find((x) => x.id === id);
    if (!p) throw new ServerApiError({ message: "El punto de venta no existe.", status: 404 });
    p.estado = estado;
  },
  async creditos(desde: string, hasta: string): Promise<ICreditoPuntoVenta[]> {
    if (!modoDemo()) return puntoVentaPerseo.creditos(desde, hasta);
    return creditos.filter((c) => c.estado === "Pendiente" && c.fecha >= desde && c.fecha <= hasta).sort((a, b) => a.fecha.localeCompare(b.fecha));
  },
  async registrar(ids: number[]): Promise<number> {
    if (!modoDemo()) return puntoVentaPerseo.registrar(ids);
    const sel = creditos.filter((c) => ids.includes(c.id) && c.estado === "Pendiente");
    if (!sel.length) throw new ServerApiError({ message: "No hay créditos pendientes seleccionados.", status: 400 });
    sel.forEach((c) => (c.estado = "Registrado"));
    return sel.length;
  },
  async rechazar(id: number): Promise<void> {
    if (!modoDemo()) return puntoVentaPerseo.rechazar(id);
    const c = creditos.find((x) => x.id === id);
    if (!c || c.estado !== "Pendiente") throw new ServerApiError({ message: "El crédito no está pendiente.", status: 409 });
    c.estado = "Rechazado";
  },
};
