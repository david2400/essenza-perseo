import "server-only";

import { ARTICULOS, MOVIMIENTOS_KARDEX } from "@/server/demo/dotacion";
import { ServerApiError } from "@/server/lib/types";
import { modoDemo } from "@/server/lib/fuente-datos";
import { inventarioDotacionPerseo } from "./perseo";
import type { IIngresoInventarioForm, IMovimientoKardex, ISaldoArticulo } from "./types";

const movimientos = [...MOVIMIENTOS_KARDEX];

/** Inventario de dotación: ingresos por compra y kardex por artículo y talla. */
export const inventarioDotacionRepository = {
  async articulos(): Promise<{ articulo: string; tipo: string; tallas: string[]; valor: number }[]> {
    if (!modoDemo()) return inventarioDotacionPerseo.articulos();
    return ARTICULOS.map((a) => ({ ...a, tallas: [...a.tallas] }));
  },
  async saldos(): Promise<ISaldoArticulo[]> {
    if (!modoDemo()) return inventarioDotacionPerseo.saldos();
    const m = new Map<string, ISaldoArticulo>();
    for (const x of movimientos) {
      const id = `${x.articulo}|${x.talla}`;
      const s = m.get(id) ?? { id, articulo: x.articulo, tipo: ARTICULOS.find((a) => a.articulo === x.articulo)?.tipo ?? "", talla: x.talla, entradas: 0, salidas: 0, saldo: 0, valorUnitario: x.valorUnitario };
      if (x.tipo === "Entrada") s.entradas += x.cantidad;
      else s.salidas += x.cantidad;
      s.saldo = s.entradas - s.salidas;
      s.valorUnitario = x.tipo === "Entrada" ? x.valorUnitario : s.valorUnitario;
      m.set(id, s);
    }
    return [...m.values()];
  },
  async movimientos(articulo: string, talla: string): Promise<IMovimientoKardex[]> {
    if (!modoDemo()) return inventarioDotacionPerseo.movimientos();
    return movimientos.filter((x) => x.articulo === articulo && x.talla === talla).sort((a, b) => a.fecha.localeCompare(b.fecha));
  },
  async ingresar(f: IIngresoInventarioForm): Promise<number> {
    if (!modoDemo()) return inventarioDotacionPerseo.ingresar(f);
    if (!f.proveedor || !f.factura.trim()) throw new ServerApiError({ message: "Indique el proveedor y la factura.", status: 400 });
    const lineas = f.lineas.filter((l) => l.articulo && l.cantidad > 0);
    if (!lineas.length) throw new ServerApiError({ message: "Agregue al menos un artículo con cantidad.", status: 400 });
    if (movimientos.some((m) => m.tipo === "Entrada" && m.documento === f.factura.trim() && m.tercero === f.proveedor))
      throw new ServerApiError({ message: `La factura ${f.factura} de ${f.proveedor} ya fue ingresada.`, status: 409 });
    let id = Math.max(...movimientos.map((m) => m.id));
    for (const l of lineas) movimientos.push({ id: ++id, fecha: f.fecha, articulo: l.articulo, talla: l.talla, tipo: "Entrada", cantidad: l.cantidad, valorUnitario: l.valor, documento: f.factura.trim(), tercero: f.proveedor });
    return lineas.reduce((s, l) => s + l.cantidad, 0);
  },
};
