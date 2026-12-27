import "server-only";

import { ACTIVOS, AREAS, CARGOS } from "@/server/demo/base";
import { modoDemo } from "@/server/lib/fuente-datos";
import { ServerApiError } from "@/server/lib/types";
import { programadorPerseo as api } from "./perseo";
import type { IEmpleadoProgramado, IFiltroProgramados, IProgramadorTurnos, IReemplazoNomenclatura } from "./types";

/** Persona que asigna turnos a cada empleado y nomenclatura de jornadas. PERSEO_DEMO=true: datos en memoria. */
const jefes = ACTIVOS.slice(0, 4);
let asignacion = new Map<number, number>(ACTIVOS.slice(4, 80).map((e, i) => [e.id, jefes[i % jefes.length]!.id]));
let nomenclatura: IReemplazoNomenclatura[] = [
  { buscar: "07:00-13:00", reemplazar: "M" },
  { buscar: "13:00-19:00", reemplazar: "T" },
];

export const programadorRepository = {
  async programadores(): Promise<IProgramadorTurnos[]> {
    if (!modoDemo()) return api.programadores();
    const ids = new Set(asignacion.values());
    return ACTIVOS.filter((e) => ids.has(e.id)).map((e) => ({ empleadoId: e.id, cedula: e.cedula }));
  },
  async empleados(f: IFiltroProgramados): Promise<IEmpleadoProgramado[]> {
    if (!modoDemo()) return api.empleados(f);
    return ACTIVOS.filter((e) => asignacion.has(e.id))
      .filter((e) => !f.empleadoId || e.id === f.empleadoId)
      .filter((e) => !f.areas.length || f.areas.includes(AREAS.indexOf(e.area as (typeof AREAS)[number]) + 1))
      .filter((e) => !f.cargos.length || f.cargos.includes(CARGOS.indexOf(e.cargo as (typeof CARGOS)[number]) + 1))
      .filter((e) => !f.programadores.length || f.programadores.includes(asignacion.get(e.id)!))
      .map((e) => {
        const p = ACTIVOS.find((x) => x.id === asignacion.get(e.id));
        return { empleadoId: e.id, cedula: e.cedula, programadorId: p?.id ?? null, programadorCedula: p?.cedula ?? "", cargoId: CARGOS.indexOf(e.cargo as (typeof CARGOS)[number]) + 1, externo: e.tipoEmpleado === "Externo" };
      });
  },
  /** editar del PHP: "Faltan datos, por favor revisar" si no hay empleados o programador. */
  async reasignar(empleados: number[], programadorId: number | null): Promise<number> {
    if (!empleados.length || !programadorId) throw new ServerApiError({ message: "Faltan datos, por favor revisar", status: 400 });
    if (!modoDemo()) return api.reasignar(empleados, programadorId);
    asignacion = new Map(asignacion);
    empleados.forEach((e) => asignacion.set(e, programadorId));
    return empleados.length;
  },
  async nomenclatura(): Promise<IReemplazoNomenclatura[]> {
    if (!modoDemo()) return api.nomenclatura();
    return nomenclatura;
  },
  /** guardarNomenclatura: reemplaza los pares del usuario; los pares con algún lado vacío se descartan. */
  async guardarNomenclatura(pares: IReemplazoNomenclatura[]): Promise<IReemplazoNomenclatura[]> {
    const validos = pares.filter((p) => p.buscar.length > 0 && p.reemplazar.length > 0);
    if (!modoDemo()) return api.guardarNomenclatura(validos);
    nomenclatura = validos;
    return nomenclatura;
  },
};
