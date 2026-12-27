import "server-only";

import { ACTIVOS } from "@/server/demo/base";
import { modoDemo } from "@/server/lib/fuente-datos";
import { ServerApiError } from "@/server/lib/types";
import { retencionPerseo as api } from "./perseo";
import type { IGuardarPerfilRetencion, IPerfilRetencion } from "./types";

/**
 * Deducciones y rentas exentas del empleado (RetencionEmpleado). PERSEO_DEMO=true: perfiles en memoria;
 * si no, perseo.ts.
 */
const perfiles = new Map<string, IPerfilRetencion>();
const semestreActual = () => (new Date().getMonth() + 1 >= 7 ? 2 : 1);
const clave = (e: number, a: number, p: number) => `${e}-${a}-${p}`;

export const deduccionRepository = {
  /** getRetencion: perfil activo del año y semestre (por defecto, el semestre del mes actual). */
  async perfil(empleadoId: number, anio?: number, periodo?: number): Promise<IPerfilRetencion | null> {
    if (!modoDemo()) return api.perfil(empleadoId, anio, periodo);
    const a = anio ?? new Date().getFullYear();
    return perfiles.get(clave(empleadoId, a, periodo ?? semestreActual())) ?? perfiles.get(clave(empleadoId, a, 1)) ?? null;
  },
  /** calcularPorcentaje con generar = 'S' (PRO_PORCENTAJE_FIJO del procedimiento 2). */
  async calcularPorcentaje(empleadoId: number, anio: number, periodo: number): Promise<IPerfilRetencion> {
    if (!modoDemo()) return api.calcularPorcentaje(empleadoId, anio, periodo);
    const e = ACTIVOS.find((x) => x.id === empleadoId);
    if (!e) throw new ServerApiError({ message: "No se encontro la retencion", status: 404 });
    const previo = perfiles.get(clave(empleadoId, anio, periodo));
    const ingresos = e.salario * 12;
    const noConstitutivos = Math.round(ingresos * 0.08);
    const exentaTrabajo = Math.round((ingresos - noConstitutivos) * 0.25);
    const gravadoUvt = Math.round(((ingresos - noConstitutivos - exentaTrabajo) / 13 / 49_799) * 100) / 100;
    const p: IPerfilRetencion = {
      id: previo?.id ?? perfiles.size + 1,
      procedimiento: 2,
      anio,
      periodo: periodo === 2 ? 2 : 1,
      vivienda: previo?.vivienda ?? 0,
      dependientes: previo?.dependientes ?? false,
      salud: previo?.salud ?? 0,
      desde: `${anio - 1}-${periodo === 2 ? "06" : "12"}-01`,
      hasta: `${anio}-${periodo === 2 ? "05" : "11"}-30`,
      ingresos,
      noConstitutivos,
      gravadoUvt,
      deduccion: 0,
      exenta: 0,
      exentaTrabajo,
      porcentajeFijo: gravadoUvt > 95 ? Math.round(((gravadoUvt - 95) * 0.19 / gravadoUvt) * 10000) / 10000 : 0,
    };
    perfiles.set(clave(empleadoId, anio, periodo), p);
    return p;
  },
  /** guardarRetencion: inactiva otros procedimientos del año e inserta o actualiza las deducciones. */
  async guardar(f: IGuardarPerfilRetencion): Promise<IPerfilRetencion | null> {
    if (f.procedimiento === 2 && !f.periodo) throw new ServerApiError({ message: "Debe indicar el semestre del procedimiento 2", status: 400 });
    if (!modoDemo()) {
      await api.guardar(f);
      return api.perfil(f.empleadoId, new Date().getFullYear(), f.procedimiento === 2 ? f.periodo! : undefined);
    }
    const anio = new Date().getFullYear();
    const periodo = f.procedimiento === 2 ? f.periodo! : 1;
    for (const [k, p] of [...perfiles]) if (k.startsWith(`${f.empleadoId}-${anio}-`) && p.procedimiento !== f.procedimiento) perfiles.delete(k);
    const previo = perfiles.get(clave(f.empleadoId, anio, periodo));
    const p: IPerfilRetencion = previo
      ? { ...previo, vivienda: f.vivienda, dependientes: f.dependientes, salud: f.salud }
      : { id: perfiles.size + 1, procedimiento: f.procedimiento, anio, periodo: periodo === 2 ? 2 : 1, vivienda: f.vivienda, dependientes: f.dependientes, salud: f.salud, desde: null, hasta: null, ingresos: 0, noConstitutivos: 0, gravadoUvt: 0, deduccion: 0, exenta: 0, exentaTrabajo: 0, porcentajeFijo: 0 };
    perfiles.set(clave(f.empleadoId, anio, periodo), p);
    return p;
  },
};
