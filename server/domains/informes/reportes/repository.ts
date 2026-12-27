import "server-only";

import { ACTIVOS, AREAS, UNIDADES } from "@/server/demo/base";
import { modoDemo } from "@/server/lib/fuente-datos";
import { ServerApiError } from "@/server/lib/types";
import { reportePerseo as api } from "./perseo";
import type {
  IFiltroDetalleEstadistica,
  IFiltroListadoNovedades,
  IFiltroNominaContable,
  IFiltroNominaReporte,
  IFiltroNovedadesPagadas,
  IFiltroResumenAnual,
  IParametrosEstadistica,
  IReporteNomina,
  ITablaReporte,
} from "./types";

/**
 * Reportes de nómina, novedades y estadística 2005A. PERSEO_DEMO=true: tablas de ejemplo con las mismas columnas
 * que devuelve perseo_java; si no, perseo.ts.
 */
const CONCEPTOS: [number, string, "D" | "C"][] = [
  [1, "Sueldo básico", "D"],
  [5, "Auxilio de transporte", "D"],
  [20, "Horas extra diurnas", "D"],
  [300, "Aporte salud empleado", "C"],
  [301, "Aporte pensión empleado", "C"],
  [410, "Libranza", "C"],
];
const tabla = (clave: string, titulo: string, filas: Record<string, unknown>[]): ITablaReporte => ({ clave, titulo, columnas: filas[0] ? Object.keys(filas[0]) : [], filas });
const delArea = (a: number) => ACTIVOS.filter((e) => e.area === AREAS[a - 1]);
const delUnidad = (u: number | null) => (u ? ACTIVOS.filter((e) => e.unidad === UNIDADES[u - 1]) : ACTIVOS);
const valor = (salario: number, c: number) => (c === 1 ? salario : c === 5 ? 200_000 : c === 20 ? Math.round(salario * 0.03) : c === 410 ? Math.round(salario * 0.05) : Math.round(salario * 0.04));
const filtraConceptos = (f: { conceptos: number[]; incluir: boolean; naturaleza: string }) =>
  CONCEPTOS.filter(([id, , nat]) => (!f.conceptos.length || f.conceptos.includes(id) === f.incluir) && (f.naturaleza === "ALL" || (f.naturaleza === "EARNED") === (nat === "D")));
let estadisticas = new Map<string, { cerrada: boolean; filas: number }>();
let parametros: IParametrosEstadistica = { salario: [1, 20], prestacional: [60, 61, 62], bonificaciones: [94, 95, 96] };

export const reporteRepository = {
  async nominaResumen(f: IFiltroNominaReporte): Promise<IReporteNomina> {
    if (!modoDemo()) return api.nominaResumen(f);
    const filas = AREAS.flatMap((area, i) => {
      const emp = delUnidad(f.unidadId).filter((e) => e.area === area);
      if (!emp.length) return [];
      return filtraConceptos(f).map(([id, nombre, nat]) => {
        const total = emp.reduce((s, e) => s + valor(e.salario, id), 0);
        return { id_concepto: id, concepto: nombre, id_area: i + 1, area, id_unidad_pago: f.unidadId ?? 1, unidad_pago: UNIDADES[(f.unidadId ?? 1) - 1], devengado: nat === "D" ? total : 0, deducido: nat === "C" ? total : 0 };
      });
    });
    return { fuente: f.fuente ?? "PAYROLL", tabla: tabla("resumen", "Resumen por area y concepto (nomina)", filas) };
  },
  async nominaDetalle(areaId: number, f: IFiltroNominaReporte): Promise<IReporteNomina> {
    if (!modoDemo()) return api.nominaDetalle(areaId, f);
    const filas = delArea(areaId).flatMap((e) => filtraConceptos(f).map(([id, nombre, nat]) => ({ cedula: e.cedula, nombre: e.nombre, id_concepto: id, concepto: nombre, devengado: nat === "D" ? valor(e.salario, id) : 0, deducido: nat === "C" ? valor(e.salario, id) : 0 })));
    return { fuente: f.fuente ?? "PAYROLL", tabla: tabla("detalle", "Detalle por empleado y concepto", filas) };
  },
  async resumenAnual(f: IFiltroResumenAnual): Promise<ITablaReporte> {
    if (!modoDemo()) return api.resumenAnual(f);
    if (!f.desde || !f.hasta) throw new ServerApiError({ message: "Indique la fecha inicial y final", status: 400 });
    const emp = delUnidad(f.unidadId).filter((e) => !f.empleados.length || f.empleados.includes(e.id)).slice(0, 30);
    return tabla("volante", "Resumen anual por empleado y concepto", emp.flatMap((e) => CONCEPTOS.slice(0, 3).map(([id, nombre]) => ({ cedula: e.cedula, nombre: e.nombre, id_concepto: id, concepto: nombre, valor: valor(e.salario, id) * 12 }))));
  },
  async nominaContable(f: IFiltroNominaContable): Promise<ITablaReporte> {
    if (!modoDemo()) return api.nominaContable(f);
    const filas = ["100", "200", "300"].filter((c) => !f.centros.length || f.centros.includes(c)).flatMap((centro) => filtraConceptos(f).map(([id, nombre, nat]) => ({ grupo: nat === "D" ? "Devengados" : "Deducciones", centro, id_concepto: id, concepto: nombre, fuente: f.fuente ?? "RESUNOMINA", debito: nat === "D" ? valor(4_000_000, id) * 12 : 0, credito: nat === "C" ? valor(4_000_000, id) * 12 : 0 })));
    return tabla("contable", "Nomina contable por grupo de concepto y centro", filas);
  },
  async contratosActivos(): Promise<number> {
    if (!modoDemo()) return api.contratosActivos();
    return ACTIVOS.length;
  },
  async novedadesPagadas(anio: number, mes: number, f: IFiltroNovedadesPagadas): Promise<ITablaReporte[]> {
    if (!modoDemo()) return api.novedadesPagadas(anio, mes, f);
    const emp = ACTIVOS.filter((_, i) => i % 9 === 2).slice(0, 20);
    return [
      tabla("nomina", "Nomina del mes de los conceptos de novedades", emp.map((e) => ({ cedula: e.cedula, nombre: e.nombre, id_concepto: 410, concepto: "Libranza", deducido: Math.round(e.salario * 0.05) }))),
      tabla("novedades", "Novedades vigentes del mes y lo aplicado en nomina", emp.map((e, i) => ({ cedula: e.cedula, nombre: e.nombre, concepto: "Libranza", estado: ["A", "P", "T"][i % 3], valor_cuota: Math.round(e.salario * 0.05), aplicado: i % 4 === 0 ? 0 : Math.round(e.salario * 0.05), saldo: Math.round(e.salario * 0.6) }))),
    ];
  },
  async listadoNovedades(anio: number, mes: number, f: IFiltroListadoNovedades): Promise<ITablaReporte> {
    if (!modoDemo()) return api.listadoNovedades(anio, mes, f);
    const emp = ACTIVOS.filter((e, i) => i % 7 === 1 && (!f.empleadoId || e.id === f.empleadoId)).slice(0, 30);
    return tabla("novedades", "Consulta de novedades", emp.map((e, i) => ({ cedula: e.cedula, nombre: e.nombre, area: e.area, concepto: ["Libranza", "Embargo", "Bonificación"][i % 3], estado: "A", fecha_inicio: `${anio}-${String(mes).padStart(2, "0")}-01`, valor: Math.round(e.salario * 0.05) })));
  },
  async quinquenios(anio: number, mes: number): Promise<ITablaReporte[]> {
    if (!modoDemo()) return api.quinquenios(anio, mes);
    const emp = ACTIVOS.filter((e) => e.fechaIngreso <= "1999-12-31").slice(0, 15);
    return [
      tabla("empleados1999", "Empleados con contrato iniciado hasta 1999 (quinquenio)", emp.map((e) => ({ cedula: e.cedula, nombre: e.nombre, fecha_ingreso: e.fechaIngreso, salario: e.salario }))),
      tabla("bonificaciones", "Bonificaciones de quinquenio pagadas en el mes", emp.filter((e) => Number(e.fechaIngreso.slice(5, 7)) === mes).map((e) => ({ cedula: e.cedula, nombre: e.nombre, valor: e.salario }))),
    ];
  },
  async parametrosEstadistica(): Promise<IParametrosEstadistica> {
    if (!modoDemo()) return api.parametrosEstadistica();
    return parametros;
  },
  async generarEstadistica(desde: string, hasta: string, p: IParametrosEstadistica): Promise<number> {
    if (!modoDemo()) return api.generarEstadistica(desde, hasta, p);
    if (estadisticas.get(`${desde}|${hasta}`)?.cerrada) throw new ServerApiError({ message: "La estadística del periodo está cerrada", status: 409 });
    parametros = p;
    estadisticas = new Map(estadisticas).set(`${desde}|${hasta}`, { cerrada: false, filas: ACTIVOS.length });
    return ACTIVOS.length;
  },
  async reporteEstadistica(desde: string, hasta: string): Promise<ITablaReporte> {
    if (!modoDemo()) return api.reporteEstadistica(desde, hasta);
    if (!estadisticas.has(`${desde}|${hasta}`)) return tabla("estadistica", "Estadistica 2005A", []);
    const grupos = new Map<string, Record<string, unknown>>();
    ACTIVOS.forEach((e) => {
      const nivel = e.salario < 2_000_000 ? 1 : e.salario < 5_000_000 ? 2 : 3;
      const k = `${e.tipoEmpleado}|${e.sexo}|${nivel}`;
      const g = grupos.get(k) ?? { centro: 1, subcentro: 1, tipo_vinculacion: e.tipoEmpleado === "Planta" ? "P" : "T", sexo: e.sexo, nivel_remuneracion: nivel, personas: 0, personas_prestaciones: 0, vlr_salario: 0, vlr_prestacion: 0 };
      g.personas = (g.personas as number) + 1;
      g.personas_prestaciones = (g.personas_prestaciones as number) + 1;
      g.vlr_salario = (g.vlr_salario as number) + e.salario * 6;
      g.vlr_prestacion = (g.vlr_prestacion as number) + Math.round(e.salario * 1.2);
      grupos.set(k, g);
    });
    return tabla("estadistica", "Estadistica 2005A", [...grupos.values()]);
  },
  async detalleEstadistica(f: IFiltroDetalleEstadistica): Promise<ITablaReporte> {
    if (!modoDemo()) return api.detalleEstadistica(f);
    const emp = ACTIVOS.filter((e) => e.sexo === f.sexo && (e.salario < 2_000_000 ? 1 : e.salario < 5_000_000 ? 2 : 3) === f.nivel).slice(0, 25);
    return tabla("detalle", "Detalle estadística", emp.map((e) => ({ cedula: e.cedula, nombre: e.nombre, centro: f.centro, subcentro: f.subcentro, tipo: "salario", valor: e.salario * 6, prestaciones: Math.round(e.salario * 1.2), bonificaciones: 0, concepto: "Sueldo básico" })));
  },
  async estadisticaCerrada(desde: string, hasta: string): Promise<boolean> {
    if (!modoDemo()) return api.estadisticaCerrada(desde, hasta);
    return estadisticas.get(`${desde}|${hasta}`)?.cerrada ?? false;
  },
  async cerrarEstadistica(desde: string, hasta: string): Promise<boolean> {
    if (!modoDemo()) return api.cerrarEstadistica(desde, hasta);
    const e = estadisticas.get(`${desde}|${hasta}`);
    if (!e) throw new ServerApiError({ message: "No hay estadística generada para el periodo", status: 409 });
    estadisticas = new Map(estadisticas).set(`${desde}|${hasta}`, { ...e, cerrada: true });
    return true;
  },
};
