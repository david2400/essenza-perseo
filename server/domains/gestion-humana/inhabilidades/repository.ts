import "server-only";

import { INHABILIDADES } from "@/server/demo/gestion-humana";
import { EMPLEADOS } from "@/server/demo/base";
import { modoDemo } from "@/server/lib/fuente-datos";
import { ServerApiError } from "@/server/lib/types";
import { inhabilidadPerseo } from "./perseo";
import type { IFiltroInhabilidades, IInhabilidad } from "./types";

/**
 * Consultas de inhabilidades (Inhabilidades / ReporteInhabilidades del PHP).
 * PERSEO_DEMO=true: datos de ejemplo; si no, perseo.ts (/api/payroll/.../disqualification-checks).
 */
let registros: IInhabilidad[] = [...INHABILIDADES];

export const inhabilidadRepository = {
  async list(f: IFiltroInhabilidades): Promise<IInhabilidad[]> {
    if (!modoDemo()) return inhabilidadPerseo.list(f);
    return registros.filter((r) => r.anio === f.anio && (!f.mes || r.mes === f.mes));
  },
  async cargar(cedula: string, mes: number, anio: number, fechaIngreso: string | null, archivo: File): Promise<IInhabilidad> {
    if (!modoDemo()) return inhabilidadPerseo.cargar(cedula, mes, anio, fechaIngreso, archivo);
    const e = EMPLEADOS.find((x) => x.cedula === cedula);
    if (!e) throw new ServerApiError({ message: `No existe un empleado con identificación ${cedula}.`, status: 404 });
    if (mes > 0 && registros.some((r) => r.empleadoId === e.id && r.mes === mes && r.anio === anio)) {
      throw new ServerApiError({ message: "Ya existe una consulta de inhabilidades para ese mes.", status: 409 });
    }
    const nuevo: IInhabilidad = { id: Math.max(0, ...registros.map((r) => r.id)) + 1, empleadoId: e.id, cedula, nombre: e.nombre, mes, anio, mesReporte: mes, fechaIngreso, archivo: archivo.name };
    registros = [nuevo, ...registros];
    return nuevo;
  },
  async urlDescarga(r: Pick<IInhabilidad, "id" | "empleadoId">): Promise<string | null> {
    if (!modoDemo()) return inhabilidadPerseo.urlDescarga(r);
    return null;
  },
  async eliminar(r: Pick<IInhabilidad, "id" | "empleadoId">): Promise<void> {
    if (!modoDemo()) return inhabilidadPerseo.eliminar(r);
    registros = registros.filter((x) => x.id !== r.id);
  },
};
