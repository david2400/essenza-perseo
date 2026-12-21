import "server-only";

import { perseoFetch } from "@/server/lib/server-fetch";
import { txt, type Dto } from "@/server/lib/perseo-catalogos";
import { ServerApiError } from "@/server/lib/types";
import type { IIngresoInventarioForm, IMovimientoKardex, ISaldoArticulo } from "./types";

/**
 * Inventario de dotación contra `/api/payroll/uniforms`: saldos en `/stock`, artículos en `/articles`
 * e ingreso por compra en POST `/stock/intake`. perseo_java no expone el kardex (movimientos) ni guarda
 * la factura y la fecha del ingreso.
 */
const U = "/payroll/uniforms";
/** Artículos sin talla (UniformStockPicker.NO_SIZE). */
const SIN_TALLA = "NO-APLICA";

export const inventarioDotacionPerseo = {
  async articulos(): Promise<{ articulo: string; tipo: string; tallas: string[]; valor: number }[]> {
    // perseo_java no publica la lista de tallas por tipo: se ofrecen las tallas que ya existen en el inventario.
    const [articulos, stock] = await Promise.all([perseoFetch.get<Dto[]>(`${U}/articles`), perseoFetch.get<Dto[]>(`${U}/stock`)]);
    return articulos.map((a) => {
      const vistas = [...new Set(stock.filter((s) => s.article_id === a.id).map((s) => txt(s.size)).filter(Boolean))].sort();
      return { articulo: txt(a.name), tipo: txt(a.article_type), tallas: txt(a.size_kind) === SIN_TALLA ? [SIN_TALLA] : vistas, valor: Number(a.unit_value ?? 0) };
    });
  },
  async saldos(): Promise<ISaldoArticulo[]> {
    const [stock, articulos] = await Promise.all([perseoFetch.get<Dto[]>(`${U}/stock`), perseoFetch.get<Dto[]>(`${U}/articles`)]);
    return stock.map((s) => {
      const disponible = Number(s.available ?? 0);
      const entregado = Number(s.delivered ?? 0);
      const total = disponible + entregado;
      return {
        id: txt(s.id),
        articulo: txt(s.article),
        tipo: txt(articulos.find((a) => a.id === s.article_id)?.article_type),
        talla: txt(s.size),
        entradas: total,
        salidas: entregado,
        saldo: disponible,
        valorUnitario: total ? Math.round(Number(s.total_value ?? 0) / total) : 0,
      };
    });
  },
  async movimientos(): Promise<IMovimientoKardex[]> {
    return [];
  },
  async ingresar(f: IIngresoInventarioForm): Promise<number> {
    const [proveedores, articulos] = await Promise.all([perseoFetch.get<Dto[]>(`${U}/suppliers`), perseoFetch.get<Dto[]>(`${U}/articles`)]);
    const proveedor = proveedores.find((p) => txt(p.name) === f.proveedor);
    if (!proveedor) throw new ServerApiError({ message: "Seleccione un proveedor válido.", status: 400 });
    const lineas = f.lineas.filter((l) => l.articulo && l.cantidad > 0);
    if (!lineas.length) throw new ServerApiError({ message: "Agregue al menos un artículo con cantidad.", status: 400 });
    const r = await perseoFetch.post<Dto>(`${U}/stock/intake`, {
      supplier_id: proveedor.id,
      lines: lineas.map((l) => {
        const a = articulos.find((x) => txt(x.name) === l.articulo);
        if (!a) throw new ServerApiError({ message: `El artículo ${l.articulo} no existe.`, status: 400 });
        return { article_id: a.id, size: l.talla || null, quantity: l.cantidad, value: l.valor };
      }),
    });
    return Number(r.created ?? 0) + Number(r.updated ?? 0) > 0 ? lineas.reduce((s, l) => s + l.cantidad, 0) : 0;
  },
};
