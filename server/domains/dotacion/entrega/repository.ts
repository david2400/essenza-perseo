import "server-only";

import { ACTIVOS } from "@/server/demo/base";
import { modoDemo } from "@/server/lib/fuente-datos";
import { ServerApiError } from "@/server/lib/types";
import { entregaPerseo } from "./perseo";
import type {
  IAsientoDotacion,
  IEntregaDotacion,
  IItemEntregaDotacion,
  ILineaEntregaDotacion,
  IPaqueteDotacion,
  IPendienteDotacion,
  IResultadoContabilizacionDotacion,
  IResultadoEntregaDotacion,
} from "./types";
import { hoyColombia } from "@/components/perseo/formato";

/**
 * Entrega de dotación por paquete con ítems pendientes, historial y contabilización.
 * PERSEO_DEMO=true: datos en memoria; si no, perseo.ts.
 */
const PAQUETES: IPaqueteDotacion[] = [
  { id: 1, tipoId: 1, tipo: "Asistencial", nombre: "Uniforme asistencial 2026-II" },
  { id: 2, tipoId: 2, tipo: "Administrativo", nombre: "Uniforme administrativo 2026-II" },
];
const ARTICULOS: Record<number, { articuloId: number; articulo: string; tipoArticulo: string; cantidad: number; valor: number }[]> = {
  1: [
    { articuloId: 11, articulo: "Bata antifluido azul", tipoArticulo: "Bata antifluido", cantidad: 2, valor: 68_000 },
    { articuloId: 12, articulo: "Pantalón quirúrgico", tipoArticulo: "Pantalón", cantidad: 2, valor: 45_000 },
    { articuloId: 13, articulo: "Zapato clínico", tipoArticulo: "Calzado", cantidad: 1, valor: 120_000 },
  ],
  2: [
    { articuloId: 21, articulo: "Camisa institucional", tipoArticulo: "Camisa / blusa", cantidad: 3, valor: 55_000 },
    { articuloId: 22, articulo: "Pantalón de dril", tipoArticulo: "Pantalón", cantidad: 2, valor: 62_000 },
  ],
};
let entregas: IEntregaDotacion[] = ACTIVOS.slice(0, 14).map((e, i) => ({
  id: i + 1, empleadoId: e.id, cedula: e.cedula, nombre: e.nombre, paquete: PAQUETES[i % 2]!.nombre, cantidad: i % 3 ? 5 : 3, completa: i % 3 !== 0, fecha: `2026-12-${String(1 + (i % 12)).padStart(2, "0")}`,
}));
const entregado = new Map<string, number>(); // `${empleado}|${paquete}|${articulo}` -> unidades
const contabilizado = { hecho: false };

export const entregaRepository = {
  async paquetes(): Promise<IPaqueteDotacion[]> {
    if (!modoDemo()) return entregaPerseo.paquetes();
    return PAQUETES;
  },
  async inscritos(documento: string): Promise<{ empleadoId: number; cedula: string; nombre: string }[]> {
    if (!modoDemo()) return entregaPerseo.inscritos(documento);
    return ACTIVOS.filter((e) => e.cedula.startsWith(documento.trim())).slice(0, 15).map((e) => ({ empleadoId: e.id, cedula: e.cedula, nombre: e.nombre }));
  },
  async pendientes(paqueteId: number, empleadoId: number): Promise<IPendienteDotacion[]> {
    if (!modoDemo()) return entregaPerseo.pendientes(paqueteId, empleadoId);
    return (ARTICULOS[paqueteId] ?? []).map((a) => {
      const ya = entregado.get(`${empleadoId}|${paqueteId}|${a.articuloId}`) ?? 0;
      return { articuloId: a.articuloId, articulo: a.articulo, tipoArticulo: a.tipoArticulo, porEntregar: Math.max(0, a.cantidad - ya), completo: ya >= a.cantidad };
    });
  },
  async entregar(paqueteId: number, empleadoId: number, lineas: ILineaEntregaDotacion[]): Promise<IResultadoEntregaDotacion> {
    if (!modoDemo()) return entregaPerseo.entregar(paqueteId, empleadoId, lineas);
    const pend = await this.pendientes(paqueteId, empleadoId);
    for (const l of lineas) {
      const p = pend.find((x) => x.articuloId === l.articuloId);
      if (!p) throw new ServerApiError({ message: "El artículo no pertenece al paquete.", status: 400 });
      if (l.cantidad > p.porEntregar) throw new ServerApiError({ message: `${p.articulo}: solo quedan ${p.porEntregar} por entregar.`, status: 400 });
    }
    const unidades = lineas.reduce((s, l) => s + l.cantidad, 0);
    if (!unidades) throw new ServerApiError({ message: "Indique al menos una unidad a entregar.", status: 400 });
    for (const l of lineas) {
      const k = `${empleadoId}|${paqueteId}|${l.articuloId}`;
      entregado.set(k, (entregado.get(k) ?? 0) + l.cantidad);
    }
    const completa = (await this.pendientes(paqueteId, empleadoId)).every((p) => p.completo);
    const e = ACTIVOS.find((x) => x.id === empleadoId)!;
    const id = Math.max(0, ...entregas.map((x) => x.id)) + 1;
    entregas = [{ id, empleadoId, cedula: e.cedula, nombre: e.nombre, paquete: PAQUETES.find((p) => p.id === paqueteId)!.nombre, cantidad: unidades, completa, fecha: hoyColombia() }, ...entregas];
    return { entregaId: id, unidades, completa };
  },
  async entregas(): Promise<IEntregaDotacion[]> {
    if (!modoDemo()) return entregaPerseo.entregas();
    return entregas;
  },
  async items(entregaId: number): Promise<IItemEntregaDotacion[]> {
    if (!modoDemo()) return entregaPerseo.items(entregaId);
    const e = entregas.find((x) => x.id === entregaId);
    const paquete = PAQUETES.find((p) => p.nombre === e?.paquete);
    return (ARTICULOS[paquete?.id ?? 0] ?? []).map((a, i) => ({ id: i + 1, articulo: a.articulo, talla: ["M", "32", "38"][i % 3]!, cantidad: 1, referenciaVale: "", proveedor: "Confecciones El Quindío S.A.S.", valor: a.valor, iva: Math.round(a.valor * 0.19), fecha: e?.fecha ?? "" }));
  },
  async asientos(mes: number | null): Promise<IAsientoDotacion[]> {
    if (!modoDemo()) return entregaPerseo.asientos(mes);
    if (!contabilizado.hecho) return [];
    return [
      { id: 1, anio: 2026, mes: mes ?? 12, descripcion: "Dotación entregada", cuenta: "51053001", centro: "010", subcentro: "010001", tercero: "", valor: 1_850_000, naturaleza: "D" },
      { id: 2, anio: 2026, mes: mes ?? 12, descripcion: "Inventario de dotación", cuenta: "14650501", centro: "010", subcentro: "010001", tercero: "", valor: 1_850_000, naturaleza: "C" },
    ];
  },
  async contabilizar(): Promise<IResultadoContabilizacionDotacion> {
    if (!modoDemo()) return entregaPerseo.contabilizar();
    if (contabilizado.hecho) throw new ServerApiError({ message: "No hay entregas pendientes por contabilizar.", status: 409 });
    contabilizado.hecho = true;
    return { encabezadoId: 1, anio: 2026, mes: 12, lineasDebito: 1, lineasCredito: 1, debito: 1_850_000, credito: 1_850_000, omitidas: 0 };
  },
  async enviarSiesa(): Promise<string> {
    if (!modoDemo()) return entregaPerseo.enviarSiesa();
    return "Simulado (modo demo)";
  },
};
