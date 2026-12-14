import "server-only";

import { ACCIONES_CONTABLES, LOG_CONTABLE } from "@/server/demo/obligaciones";
import { ServerApiError } from "@/server/lib/types";
import type { IAccionContable, ILogContable } from "./types";

/** Estructura de archivos contables para Siesa. */
let acciones: IAccionContable[] = [...ACCIONES_CONTABLES];
let log: ILogContable[] = [...LOG_CONTABLE];
const ahora = () => new Date().toISOString().slice(0, 16).replace("T", " ");

export const contableRepository = {
  async acciones(): Promise<IAccionContable[]> {
    return acciones;
  },
  async log(): Promise<ILogContable[]> {
    return log;
  },
  async ejecutar(id: string): Promise<{ acciones: IAccionContable[]; log: ILogContable[] }> {
    const a = acciones.find((x) => x.id === id);
    if (!a) throw new ServerApiError({ message: "La acción no existe.", status: 404 });
    acciones = acciones.map((x) => (x.id === id ? { ...x, estado: "Ejecutado", ultimaEjecucion: ahora() } : x));
    log = [{ id: Math.max(0, ...log.map((l) => l.id)) + 1, fecha: ahora(), accion: a.titulo, mensaje: "Ejecución completada.", estado: "OK" }, ...log];
    return { acciones, log };
  },
  async pasarASiesa(): Promise<ILogContable[]> {
    if (acciones.some((a) => a.estado !== "Ejecutado")) throw new ServerApiError({ message: "Ejecute todas las acciones sin errores antes de pasar a Siesa.", status: 409 });
    log = [{ id: Math.max(0, ...log.map((l) => l.id)) + 1, fecha: ahora(), accion: "Pasar a Siesa", mensaje: "Comprobantes enviados a Siesa.", estado: "OK" }, ...log];
    return log;
  },
};
