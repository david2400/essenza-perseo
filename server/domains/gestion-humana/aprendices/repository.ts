import "server-only";

import { ACTIVOS } from "@/server/demo/base";
import { modoDemo } from "@/server/lib/fuente-datos";
import { ServerApiError } from "@/server/lib/types";
import { aprendizPerseo } from "./perseo";
import type { IDatosPeriodoAprendiz, IPeriodoAprendiz } from "./types";

const mal = (m: string, status = 400) => new ServerApiError({ message: m, status });
let demo: IPeriodoAprendiz[] = ACTIVOS.filter((e) => e.tipoContrato === "Aprendizaje SENA").map((e, i) => ({
  id: i + 1,
  empleadoId: e.id,
  cedula: e.cedula,
  etapa: i % 2 ? "PRODUCTIVA" : "LECTIVA",
  porcentaje: i % 2 ? 100 : 75,
  inicio: i % 2 ? "2026-07-01" : "2026-01-15",
  fin: i % 2 ? "2026-12-31" : "2026-06-30",
  activo: true,
}));

/** Reglas de Perseo (y del PHP donde existen): etapa, porcentaje 1..100 con 2 decimales, fin no anterior al inicio. */
function validar(d: IDatosPeriodoAprendiz) {
  if (!d.empleadoId) throw mal("Seleccione el empleado.");
  if (d.etapa !== "LECTIVA" && d.etapa !== "PRODUCTIVA") throw mal("La etapa debe ser LECTIVA o PRODUCTIVA.");
  if (!(d.porcentaje >= 1 && d.porcentaje <= 100) || Math.round(d.porcentaje * 100) !== d.porcentaje * 100) throw mal("El porcentaje debe estar entre 1 y 100, con máximo 2 decimales.");
  if (d.inicio && d.fin && d.fin < d.inicio) throw mal("La fecha final no puede ser anterior a la inicial.");
}

export const aprendizRepository = {
  async list(empleadoId?: number): Promise<IPeriodoAprendiz[]> {
    return modoDemo() ? demo.filter((x) => !empleadoId || x.empleadoId === empleadoId) : aprendizPerseo.list(empleadoId);
  },
  async crear(d: IDatosPeriodoAprendiz): Promise<IPeriodoAprendiz> {
    validar(d);
    if (!modoDemo()) return aprendizPerseo.crear(d);
    const e = ACTIVOS.find((x) => x.id === d.empleadoId);
    if (!e) throw mal("Empleado no encontrado", 404);
    if (demo.some((x) => x.empleadoId === d.empleadoId)) throw mal("El empleado ya tiene periodo de aprendiz; edítelo.", 409);
    const p = { ...d, id: Math.max(0, ...demo.map((x) => x.id)) + 1, cedula: e.cedula };
    demo = [p, ...demo];
    return p;
  },
  async actualizar(id: number, d: IDatosPeriodoAprendiz): Promise<IPeriodoAprendiz> {
    validar(d);
    if (!modoDemo()) return aprendizPerseo.actualizar(id, d);
    const x = demo.find((y) => y.id === id);
    if (!x) throw mal("Periodo no encontrado", 404);
    const p = { ...x, ...d };
    demo = demo.map((y) => (y.id === id ? p : y));
    return p;
  },
  async inactivar(id: number): Promise<IPeriodoAprendiz> {
    if (!modoDemo()) return aprendizPerseo.inactivar(id);
    const x = demo.find((y) => y.id === id);
    if (!x) throw mal("Periodo no encontrado", 404);
    const p = { ...x, activo: false };
    demo = demo.map((y) => (y.id === id ? p : y));
    return p;
  },
};
