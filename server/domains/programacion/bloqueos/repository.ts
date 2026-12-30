import "server-only";

import { BLOQUEOS } from "@/server/demo/programacion";
import { UNIDADES } from "@/server/demo/base";
import { modoDemo } from "@/server/lib/fuente-datos";
import { ServerApiError } from "@/server/lib/types";
import { bloqueoPerseo } from "./perseo";
import type { IBloqueo, INuevoBloqueo } from "./types";
import { ahoraColombia } from "@/components/perseo/formato";

let bloqueos: IBloqueo[] = [...BLOQUEOS];
let siguiente = 100;

/**
 * Bloqueo de la programación por periodo y unidad. Guardar reemplaza lo que había para ese
 * mes (o mes y unidad) con estado bloqueado; alternar cambia entre bloqueado y abierto.
 */
export const bloqueoRepository = {
  async list(): Promise<IBloqueo[]> {
    if (!modoDemo()) return bloqueoPerseo.list(4);
    return [...bloqueos].sort((a, b) => b.anio - a.anio || b.mes - a.mes || (a.unidadId ?? 0) - (b.unidadId ?? 0));
  },
  async guardar(b: INuevoBloqueo): Promise<IBloqueo[]> {
    if (!b.anio || !b.mes || b.mes < 1 || b.mes > 12) throw new ServerApiError({ message: "Seleccione el año y el mes.", status: 400 });
    if (!modoDemo()) return bloqueoPerseo.guardar(b);
    const ahora = ahoraColombia();
    const nuevos: IBloqueo[] = b.todas
      ? UNIDADES.map((u, i) => ({ id: siguiente++, anio: b.anio, mes: b.mes, unidadId: i + 1, unidad: u, bloqueado: true, usuario: "demo", fecha: ahora }))
      : [{ id: siguiente++, anio: b.anio, mes: b.mes, unidadId: b.unidadId, unidad: b.unidadId ? (UNIDADES[b.unidadId - 1] ?? `Unidad ${b.unidadId}`) : "Todas", bloqueado: true, usuario: "demo", fecha: ahora }];
    bloqueos = bloqueos.filter((x) => !(x.anio === b.anio && x.mes === b.mes && (b.todas || !b.unidadId || x.unidadId === b.unidadId)));
    bloqueos.push(...nuevos);
    // Como perseo_java: devuelve los bloqueos del mes guardado.
    return bloqueos.filter((x) => x.anio === b.anio && x.mes === b.mes);
  },
  async alternar(id: number): Promise<IBloqueo> {
    if (!modoDemo()) return bloqueoPerseo.alternar(id);
    const b = bloqueos.find((x) => x.id === id);
    if (!b) throw new ServerApiError({ message: "El registro no existe.", status: 404 });
    const nuevo: IBloqueo = { ...b, bloqueado: !b.bloqueado, usuario: "demo", fecha: ahoraColombia() };
    bloqueos = bloqueos.map((x) => (x.id === id ? nuevo : x));
    return nuevo;
  },
};
