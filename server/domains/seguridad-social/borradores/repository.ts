import "server-only";

import { BORRADORES_PILA } from "@/server/demo/obligaciones";
import { ServerApiError } from "@/server/lib/types";
import type { IBorradorPila, IRegistroAporte } from "./types";

/** Borradores de la planilla con ajustes manuales y visto bueno. */
let borradores: IBorradorPila[] = BORRADORES_PILA.map((b) => ({ ...b, registros: [...b.registros] }));
const total = (rs: IRegistroAporte[]) => rs.reduce((s, x) => s + x.salud + x.pension + x.arl + x.caja, 0);

export const borradorRepository = {
  async list(): Promise<IBorradorPila[]> {
    return borradores;
  },
  async ajustar(id: number, registro: IRegistroAporte): Promise<IBorradorPila> {
    const b = borradores.find((x) => x.id === id);
    if (!b) throw new ServerApiError({ message: "El borrador no existe.", status: 404 });
    if (b.estado === "Con VoBo") throw new ServerApiError({ message: "El borrador ya tiene visto bueno y no admite ajustes.", status: 409 });
    const registros = b.registros.map((r) => (r.empleadoId === registro.empleadoId ? registro : r));
    const nuevo = { ...b, registros, totalAportes: total(registros) };
    borradores = borradores.map((x) => (x.id === id ? nuevo : x));
    return nuevo;
  },
  async darVoBo(id: number): Promise<IBorradorPila> {
    const b = borradores.find((x) => x.id === id);
    if (!b) throw new ServerApiError({ message: "El borrador no existe.", status: 404 });
    const nuevo = { ...b, estado: "Con VoBo" as const };
    borradores = borradores.map((x) => (x.id === id ? nuevo : x));
    return nuevo;
  },
};
