import "server-only";

import { ACTIVOS } from "@/server/demo/base";
import { modoDemo } from "@/server/lib/fuente-datos";
import { ServerApiError } from "@/server/lib/types";
import { permisoCentroPerseo } from "./perseo";
import type { IPermisoCentro } from "./types";

const mal = (m: string, status = 400) => new ServerApiError({ message: m, status });
let demo: IPermisoCentro[] = [
  ...ACTIVOS.slice(0, 2).map((e, i) => ({ id: i + 1, empleadoId: e.id, cedula: e.cedula, usuarioId: 100 + i, centro: 0, subcentro: 0, activo: true })),
  ...ACTIVOS.slice(2, 6).map((e, i) => ({ id: i + 3, empleadoId: e.id, cedula: e.cedula, usuarioId: 102 + i, centro: i % 2 ? 20 : 10, subcentro: i % 2 ? 2001 : 1001, activo: true })),
];

export const permisoCentroRepository = {
  async list(): Promise<IPermisoCentro[]> {
    const xs = modoDemo() ? demo : await permisoCentroPerseo.list();
    return [...xs].sort((a, b) => a.cedula.localeCompare(b.cedula) || a.centro - b.centro || a.subcentro - b.subcentro);
  },
  /** Como `crear` del PHP: reemplaza los subcentros del empleado en el centro. Centro 0 (todos) exige subcentro 0. */
  async asignar(empleadoId: number, centro: number, subcentros: number[]): Promise<IPermisoCentro[]> {
    if (!empleadoId) throw mal("Seleccione el empleado.");
    if (!Number.isInteger(centro) || centro < 0) throw mal("Seleccione el centro.");
    const subs = [...new Set(subcentros.map(Number))];
    if (!subs.length) throw mal("Seleccione al menos un subcentro.");
    if (centro === 0 && (subs.length !== 1 || subs[0] !== 0)) throw mal("Con todos los centros el subcentro debe ser todos.");
    if (modoDemo()) {
      const e = ACTIVOS.find((x) => x.id === empleadoId);
      if (!e) throw mal("Empleado no encontrado", 404);
      let id = Math.max(0, ...demo.map((x) => x.id));
      demo = [...demo.filter((x) => !(x.empleadoId === empleadoId && x.centro === centro)), ...subs.map((s) => ({ id: ++id, empleadoId, cedula: e.cedula, usuarioId: null, centro, subcentro: s, activo: true }))];
    } else await permisoCentroPerseo.asignar(empleadoId, centro, subs);
    return this.list();
  },
  async eliminar(id: number): Promise<IPermisoCentro[]> {
    if (modoDemo()) demo = demo.filter((x) => x.id !== id);
    else await permisoCentroPerseo.eliminar(id);
    return this.list();
  },
  async subcentrosConPermiso(centro: number): Promise<number[]> {
    if (modoDemo()) return [...new Set(demo.filter((x) => x.centro === centro).map((x) => x.subcentro))];
    return permisoCentroPerseo.subcentrosConPermiso(centro);
  },
};
