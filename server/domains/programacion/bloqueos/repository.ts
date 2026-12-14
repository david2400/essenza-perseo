import "server-only";

import { BLOQUEOS, PROGRAMADORES } from "@/server/demo/programacion";
import { ServerApiError } from "@/server/lib/types";
import type { IBloqueo, IProgramador } from "./types";

/** Bloqueo de la programación por periodo/unidad y persona que asigna turnos. */
let bloqueos: IBloqueo[] = [...BLOQUEOS];
let programadores: IProgramador[] = [...PROGRAMADORES];

export const bloqueoRepository = {
  async list(): Promise<IBloqueo[]> {
    return bloqueos;
  },
  async programadores(): Promise<IProgramador[]> {
    return programadores;
  },
  async alternar(id: number): Promise<IBloqueo> {
    const b = bloqueos.find((x) => x.id === id);
    if (!b) throw new ServerApiError({ message: "El registro no existe.", status: 404 });
    const nuevo: IBloqueo = { ...b, estado: b.estado === "Bloqueado" ? "Abierto" : "Bloqueado", usuario: "Usuario actual", fecha: new Date().toISOString().slice(0, 10) };
    bloqueos = bloqueos.map((x) => (x.id === id ? nuevo : x));
    return nuevo;
  },
  async reasignar(empleadoId: number, programador: string): Promise<IProgramador> {
    const p = programadores.find((x) => x.empleadoId === empleadoId);
    if (!p) throw new ServerApiError({ message: "El empleado no existe.", status: 404 });
    if (!programador) throw new ServerApiError({ message: "Seleccione el programador.", status: 400 });
    const nuevo = { ...p, programador };
    programadores = programadores.map((x) => (x.empleadoId === empleadoId ? nuevo : x));
    return nuevo;
  },
};
