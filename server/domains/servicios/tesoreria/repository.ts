import "server-only";

import { empleadoPorId } from "@/server/demo/base";
import { PAGOS_TESORERIA } from "@/server/demo/servicios";
import { ServerApiError } from "@/server/lib/types";
import { modoDemo } from "@/server/lib/fuente-datos";
import { pagoTesoreriaPerseo } from "./perseo";
import type { IPagoTesoreria, IPagoTesoreriaForm } from "./types";
import { hoyColombia } from "@/components/perseo/formato";

const pagos = [...PAGOS_TESORERIA];

/** Pagos que se hacen por tesorería y no por transferencia de nómina. */
export const pagoTesoreriaRepository = {
  async list(): Promise<IPagoTesoreria[]> {
    if (!modoDemo()) return pagoTesoreriaPerseo.list();
    return [...pagos].sort((a, b) => b.id - a.id);
  },
  async guardar(f: IPagoTesoreriaForm): Promise<IPagoTesoreria> {
    if (!modoDemo()) return pagoTesoreriaPerseo.guardar(f);
    const e = empleadoPorId(f.empleadoId);
    if (!e) throw new ServerApiError({ message: "El empleado no existe.", status: 404 });
    if (f.valorTesoreria <= 0) throw new ServerApiError({ message: "El valor de tesorería debe ser mayor que cero.", status: 400 });
    const previo = f.id ? pagos.find((p) => p.id === f.id) : undefined;
    const p: IPagoTesoreria = {
      ...(previo ?? { id: Math.max(...pagos.map((x) => x.id)) + 1, estado: "A", usrCrea: "usuario.actual", fecCrea: hoyColombia() }),
      ...f,
      id: previo?.id ?? Math.max(...pagos.map((x) => x.id)) + 1,
      cedula: e.cedula,
      nombre: e.nombre,
    } as IPagoTesoreria;
    if (previo) pagos[pagos.indexOf(previo)] = p;
    else pagos.push(p);
    return p;
  },
  async cambiarEstado(id: number, estado: "A" | "I"): Promise<void> {
    if (!modoDemo()) return pagoTesoreriaPerseo.cambiarEstado(id, estado);
    const p = pagos.find((x) => x.id === id);
    if (!p) throw new ServerApiError({ message: "El pago no existe.", status: 404 });
    p.estado = estado;
  },
};
