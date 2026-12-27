import "server-only";

import { ACTIVOS, AREAS, UNIDADES } from "@/server/demo/base";
import { CESANTIAS, PRIMAS } from "@/server/demo/prestaciones";
import { modoDemo } from "@/server/lib/fuente-datos";
import { ServerApiError } from "@/server/lib/types";
import { consultaPrestacionPerseo as api } from "./perseo";
import type {
  ConceptoPrestacion,
  IAreaPrestacion,
  ICandidatoBonificacion,
  IDetallePrestacion,
  IFilaListadoPrestacion,
  IFiltroPrestacion,
  IGrabarBonificacion,
  IPendientePrima,
  IPersonaAreaPrestacion,
  IResultadoBonificacion,
  IResultadoCesantias,
  IResultadoPrimas,
} from "./types";

/** Consultas de cesantías y primas. En modo demo salen de las prestaciones ficticias. */
const unidadId = (nombre: string) => UNIDADES.indexOf(nombre as (typeof UNIDADES)[number]) + 1;
const areaId = (nombre: string) => AREAS.indexOf(nombre as (typeof AREAS)[number]) + 1;
const emp = (id: number) => ACTIVOS.find((e) => e.id === id)!;
const grabadas = new Set<string>();

type Fila = { empleadoId: number; valor: number };
function filasDemo(concepto: ConceptoPrestacion): Fila[] {
  if (concepto === "PREMIUM") return PRIMAS.map((p) => ({ empleadoId: p.empleadoId, valor: p.prima }));
  return CESANTIAS.map((c) => ({ empleadoId: c.empleadoId, valor: concepto === "SEVERANCE" ? c.cesantias : c.intereses }));
}
const enUnidad = (f: IFiltroPrestacion) => (id: number) => !f.unidadId || unidadId(emp(id).unidad) === f.unidadId;

function candidatosDemo(clase: "quinquenio" | "extralegal", anio: number): ICandidatoBonificacion[] {
  return ACTIVOS.map((e) => ({ e, anios: anio - Number(e.fechaIngreso.slice(0, 4)) }))
    .filter(({ e, anios }) => (clase === "quinquenio" ? anios > 0 && anios % 5 === 0 : e.unidad === "Salud"))
    .map(({ e, anios }) => ({
      empleadoId: e.id,
      cedula: e.cedula,
      nombre: e.nombre,
      anios,
      inicioContrato: e.fechaIngreso,
      salario: e.salario,
      valor: clase === "quinquenio" ? Math.round(e.salario * (anios >= 20 ? 2.5 : 2) * 1.1767) : Math.round(e.salario / 2),
    }));
}

export const consultaPrestacionRepository = {
  async resultadoCesantias(f: IFiltroPrestacion): Promise<IResultadoCesantias> {
    if (!modoDemo()) return api.resultadoCesantias(f);
    const porUnidad = new Map<number, { cesantias: number; intereses: number; n: number }>();
    for (const c of CESANTIAS.filter((c) => enUnidad(f)(c.empleadoId))) {
      const u = unidadId(c.unidad);
      const x = porUnidad.get(u) ?? { cesantias: 0, intereses: 0, n: 0 };
      porUnidad.set(u, { cesantias: x.cesantias + c.cesantias, intereses: x.intereses + c.intereses, n: x.n + 1 });
    }
    const unidades = [...porUnidad].map(([id, x]) => ({ unidadId: id, unidad: UNIDADES[id - 1] ?? String(id), cesantias: x.cesantias, intereses: x.intereses, cantidadCesantias: x.n, cantidadIntereses: x.n }));
    return { unidades, cantidadCesantias: unidades.reduce((s, u) => s + u.cantidadCesantias, 0), cantidadIntereses: unidades.reduce((s, u) => s + u.cantidadIntereses, 0) };
  },
  async resultadoPrimas(f: IFiltroPrestacion): Promise<IResultadoPrimas> {
    if (!modoDemo()) return api.resultadoPrimas(f);
    const porUnidad = new Map<number, { valor: number; n: number }>();
    for (const p of PRIMAS.filter((p) => enUnidad(f)(p.empleadoId))) {
      const u = unidadId(p.unidad);
      const x = porUnidad.get(u) ?? { valor: 0, n: 0 };
      porUnidad.set(u, { valor: x.valor + p.prima, n: x.n + 1 });
    }
    const unidades = [...porUnidad].map(([id, x]) => ({ unidadId: id, unidad: UNIDADES[id - 1] ?? String(id), valor: x.valor, cantidad: x.n }));
    return { unidades, total: unidades.reduce((s, u) => s + u.valor, 0), cantidad: unidades.reduce((s, u) => s + u.cantidad, 0), pendientes: unidades.slice(0, 2).map((u) => ({ unidadId: u.unidadId, unidad: u.unidad, cantidad: 2 })) };
  },
  async areas(concepto: ConceptoPrestacion, f: IFiltroPrestacion): Promise<IAreaPrestacion[]> {
    if (!modoDemo()) return api.areas(concepto, f);
    const m = new Map<string, IAreaPrestacion>();
    for (const r of filasDemo(concepto).filter((r) => enUnidad(f)(r.empleadoId))) {
      const e = emp(r.empleadoId);
      const k = `${e.unidad}|${e.area}`;
      const x = m.get(k) ?? { unidadId: unidadId(e.unidad), areaId: areaId(e.area), area: e.area, valor: 0, personas: 0 };
      x.valor += r.valor;
      x.personas += 1;
      m.set(k, x);
    }
    return [...m.values()].sort((a, b) => b.valor - a.valor);
  },
  async personasArea(concepto: ConceptoPrestacion, area: number, f: IFiltroPrestacion): Promise<IPersonaAreaPrestacion[]> {
    if (!modoDemo()) return api.personasArea(concepto, area, f);
    return filasDemo(concepto)
      .filter((r) => enUnidad(f)(r.empleadoId) && areaId(emp(r.empleadoId).area) === area)
      .map((r) => {
        const e = emp(r.empleadoId);
        return { empleadoId: e.id, cedula: e.cedula, nombre: e.nombre, inicioContrato: e.fechaIngreso, valor: r.valor, cantidad: 1, salario: e.salario };
      });
  },
  async pendientesPrima(anio: number, semestre: number, unidad: number): Promise<IPendientePrima[]> {
    if (!modoDemo()) return api.pendientesPrima(anio, semestre, unidad);
    return ACTIVOS.filter((e) => unidadId(e.unidad) === unidad)
      .slice(0, 2)
      .map((e) => ({ empleadoId: e.id, cedula: e.cedula, nombre: e.nombre, inicioContrato: e.fechaIngreso, finContrato: e.fechaFinContrato ?? "", salario: e.salario, tipoContrato: e.tipoContrato, inicioUltimoPeriodo: `${anio}-${semestre === 1 ? "01" : "07"}-01`, finUltimoPeriodo: `${anio}-${semestre === 1 ? "06-15" : "12-15"}` }));
  },
  async listado(tipo: "C" | "P", f: IFiltroPrestacion): Promise<IFilaListadoPrestacion[]> {
    if (!modoDemo()) return api.listado(tipo, f);
    const base = (id: number) => {
      const e = emp(id);
      return { empleadoId: e.id, cedula: e.cedula, nombre: e.nombre, unidad: e.unidad, area: e.area, cargo: e.cargo, salario: e.salario, inicioContrato: e.fechaIngreso };
    };
    if (tipo === "P") return PRIMAS.filter((p) => enUnidad(f)(p.empleadoId)).map((p) => ({ ...base(p.empleadoId), devengado: p.prima, deducido: 0, cesantias: 0, intereses: 0, cantidad: p.dias }));
    return CESANTIAS.filter((c) => enUnidad(f)(c.empleadoId)).map((c) => ({ ...base(c.empleadoId), devengado: 0, deducido: c.anticipos, cesantias: c.cesantias, intereses: c.intereses, cantidad: c.dias }));
  },
  async detalle(tipo: "C" | "P", empleadoId: number, anio: number, semestre: number): Promise<IDetallePrestacion> {
    if (!modoDemo()) return api.detalle(tipo, empleadoId, anio, semestre);
    const e = ACTIVOS.find((x) => x.id === empleadoId);
    if (!e) throw new ServerApiError({ message: "El empleado no existe", status: 404 });
    const c = CESANTIAS.find((x) => x.empleadoId === empleadoId);
    const p = PRIMAS.find((x) => x.empleadoId === empleadoId);
    const meses = tipo === "C" ? Array.from({ length: 12 }, (_, i) => i + 1) : semestre === 1 ? [1, 2, 3, 4, 5, 6] : [7, 8, 9, 10, 11, 12];
    const promedio = [{ codigo: 1, concepto: "SUELDO BÁSICO", meses: Object.fromEntries(meses.map((m) => [m, e.salario])) as Record<number, number> }];
    const desde = tipo === "C" ? (c?.desde ?? `${anio}-01-01`) : `${anio}-${semestre === 1 ? "01" : "07"}-01`;
    const hasta = tipo === "C" ? `${anio}-12-31` : `${anio}-${semestre === 1 ? "06-30" : "12-31"}`;
    const valor = tipo === "C" ? (c?.cesantias ?? 0) : (p?.prima ?? 0);
    return {
      empleadoId,
      tipo,
      diasTrabajados: { desde, hasta, dias: tipo === "C" ? (c?.dias ?? 0) : (p?.dias ?? 0), baseSalario: "SF", salario: e.salario },
      lineas: [
        { concepto: tipo === "C" ? "CESANTÍAS" : "PRIMA DE SERVICIOS", fechaMovimiento: hasta, desde, hasta, cantidad: tipo === "C" ? (c?.dias ?? 0) : (p?.dias ?? 0), devengado: valor, deducido: 0, novedadId: null },
        ...(tipo === "C" ? [{ concepto: "INTERESES A LAS CESANTÍAS", fechaMovimiento: hasta, desde, hasta, cantidad: c?.dias ?? 0, devengado: c?.intereses ?? 0, deducido: 0, novedadId: null }] : []),
      ],
      embargos: [],
      deducciones: [],
      anticipos: c?.anticipos ? [{ fechaSolicitud: `${anio}-06-10`, desde, hasta: `${anio}-05-31`, salarioBase: c.salarioBase, cesantiasPagadas: c.anticipos, cesantiasAcumuladas: c.cesantias, interesesAcumulados: c.intereses }] : [],
      licencias: [],
      promedio,
      totalesMes: Object.fromEntries(meses.map((m) => [m, e.salario])),
      promedioMensual: e.salario,
      promedioConSalario: false,
    };
  },
  async candidatos(clase: "quinquenio" | "extralegal", anio: number, semestre = 2): Promise<ICandidatoBonificacion[]> {
    if (!modoDemo()) return clase === "quinquenio" ? api.quinquenios(anio) : api.extralegales(anio, semestre);
    return candidatosDemo(clase, anio).filter((c) => !grabadas.has(`${clase}-${anio}-${semestre}-${c.empleadoId}`));
  },
  async grabar(clase: "quinquenio" | "extralegal", g: IGrabarBonificacion): Promise<IResultadoBonificacion> {
    if (!modoDemo()) return api.grabar(clase, g);
    if (!g.fechaAfecta) throw new ServerApiError({ message: "Debe indicar la fecha que afecta", status: 400 });
    if (g.items.length === 0) throw new ServerApiError({ message: "Seleccione al menos un funcionario", status: 400 });
    g.items.forEach((i) => grabadas.add(`${clase}-${g.anio}-${g.semestre ?? 2}-${i.empleadoId}`));
    return { creadas: g.items.length, mensaje: "Novedades grabadas correctamente" };
  },
};
