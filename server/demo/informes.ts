/** @format */

import "server-only";
import type { ICertificado220, IConteo, IEstadisticaFuncionarios, IFilaNominaArea, IFilaReporteNovedad, IInformeIncapacidades, ILineaSuplementario, ISuplementarioEmpleado, ISuplementarios } from "@/server/domains/informes/types";
import { ACTIVOS, AREAS, EMPLEADOS, SMLV_2026, azar, empleadoPorId, entre, redondear } from "./base";
import { INCAPACIDADES, NOVEDADES } from "./nomina";

const r = azar(9105);
const contar = (xs: string[]): IConteo[] => {
  const m = new Map<string, number>();
  xs.forEach((x) => m.set(x, (m.get(x) ?? 0) + 1));
  return [...m.entries()].map(([texto, valor]) => ({ texto, valor })).sort((a, b) => b.valor - a.valor);
};

export const REPORTE_NOVEDADES: IFilaReporteNovedad[] = NOVEDADES.map((n) => {
  const e = empleadoPorId(n.empleadoId)!;
  return { ...n, area: e.area, centro: e.centro, periodo: Number(n.fechaInicial.slice(8)) > 15 ? "Diciembre Q2" : "Diciembre Q1" };
});

export const NOMINA_AREAS: IFilaNominaArea[] = AREAS.flatMap((area) => {
  const emps = ACTIVOS.filter((e) => e.area === area);
  const base = emps.reduce((s, e) => s + e.salario, 0);
  const aux = emps.filter((e) => e.salario <= 2 * SMLV_2026).length * 200_000;
  const conceptos: [string, IFilaNominaArea["tipo"], string, number, number][] = [
    ["Sueldo básico", "Devengo", "510506", base, 0.01],
    ["Auxilio de transporte", "Devengo", "510527", aux, 0.02],
    ["Horas extras y recargos", "Devengo", "510515", base * 0.035, 0.35],
    ["Bonificaciones", "Devengo", "510548", base * 0.02, 0.6],
    ["Aporte salud empleado", "Deducción", "237005", base * 0.04, 0.01],
    ["Aporte pensión empleado", "Deducción", "238030", base * 0.04, 0.01],
    ["Libranzas y fondo de empleados", "Deducción", "238095", base * 0.05, 0.1],
    ["Pensión empresa", "Aporte empresa", "510570", base * 0.12, 0.01],
    ["Caja de compensación", "Aporte empresa", "510572", base * 0.04, 0.01],
  ];
  return conceptos.map(([concepto, tipo, cuenta, v, var_], i) => ({
    id: `${area}-${i}`,
    area,
    concepto,
    tipo,
    cuenta,
    meses: Array.from({ length: 12 }, (_, m) => redondear(v * (1 + (r() - 0.5) * var_) * (m === 5 || m === 11 ? (i === 3 ? 2.5 : 1) : 1), 1000)),
  }));
});

const edad = (f: string) => 2026 - Number(f.slice(0, 4));
const RANGOS_EDAD = (n: number) => (n <= 25 ? "18 a 25" : n <= 35 ? "26 a 35" : n <= 45 ? "36 a 45" : n <= 55 ? "46 a 55" : "Más de 55");
const RANGO_SAL = (s: number) => (s <= SMLV_2026 ? "Hasta 1 SMLV" : s <= 2 * SMLV_2026 ? "Más de 1 a 2 SMLV" : s <= 4 * SMLV_2026 ? "Más de 2 a 4 SMLV" : "Más de 4 SMLV");

export const ESTADISTICA_FUNCIONARIOS: IEstadisticaFuncionarios = {
  total: ACTIVOS.length,
  porSexo: contar(ACTIVOS.map((e) => (e.sexo === "F" ? "Mujeres" : "Hombres"))),
  porEdad: ["18 a 25", "26 a 35", "36 a 45", "46 a 55", "Más de 55"].map((t) => ({ texto: t, valor: ACTIVOS.filter((e) => RANGOS_EDAD(edad(e.fechaNacimiento)) === t).length })),
  porTipoContrato: contar(ACTIVOS.map((e) => e.tipoContrato)),
  porArea: contar(ACTIVOS.map((e) => e.area)),
  porRangoSalarial: ["Hasta 1 SMLV", "Más de 1 a 2 SMLV", "Más de 2 a 4 SMLV", "Más de 4 SMLV"].map((t) => ({ texto: t, valor: ACTIVOS.filter((e) => RANGO_SAL(e.salario) === t).length })),
  porUnidad: [...new Set(ACTIVOS.map((e) => e.unidad))].map((unidad) => {
    const xs = ACTIVOS.filter((e) => e.unidad === unidad);
    return { unidad, mujeres: xs.filter((e) => e.sexo === "F").length, hombres: xs.filter((e) => e.sexo === "M").length, nomina: xs.reduce((s, e) => s + e.salario, 0) };
  }),
  mensual: Array.from({ length: 12 }, (_, i) => {
    const fin = `2026-${String(i + 1).padStart(2, "0")}-31`;
    const ini = `2026-${String(i + 1).padStart(2, "0")}-01`;
    return {
      mes: i + 1,
      planta: EMPLEADOS.filter((e) => e.fechaIngreso <= fin && (e.estado === "Activo" || (e.fechaFinContrato ?? "9999") >= ini)).length,
      ingresos: EMPLEADOS.filter((e) => e.fechaIngreso >= ini && e.fechaIngreso <= fin).length,
      retiros: entre(r, 0, 3),
    };
  }),
};

/** Porcentaje de cada clasificación de pro_horas (en la fila real viene de los parámetros de nómina). */
const PORCENTAJES: Record<string, number> = { HED: 125, HEN: 175, HN: 35, FE: 75, HFN: 110, HEFD: 200, HEFN: 250 };

/** Suplementarios de ejemplo con la forma de Programacion_Consolidado_Mes y las fórmulas del PHP. */
export function suplementariosDemo(anio: number, mes: number): ISuplementarios {
  const rr = azar(anio * 100 + mes);
  const lineas: ILineaSuplementario[] = [];
  ACTIVOS.filter((_, i) => i % 3 === 0).forEach((e, i) => {
    const porHoras = i % 7 === 0;
    const valorHora = porHoras ? Math.round(e.salario / 230) : 0;
    const clases = Object.keys(PORCENTAJES).filter(() => rr() < 0.45);
    if (porHoras) clases.unshift("");
    for (const c of clases) {
      const horas = c === "" ? entre(rr, 40, 120) : entre(rr, 1, 16);
      const porcentaje = c === "" ? 0 : PORCENTAJES[c]!;
      const valor = Math.ceil((e.salario / 230) * horas * (porcentaje / 100));
      lineas.push({
        fila: lineas.length,
        empleadoId: e.id,
        cedula: e.cedula,
        nombre: e.nombre,
        clasificacion: c,
        porcentaje,
        horas,
        salario: e.salario,
        valorHora,
        valor,
        valorPorHoras: porHoras ? Math.ceil(horas * valorHora * (porcentaje === 0 ? 1 : porcentaje / 100)) : null,
        centro: "10",
        centroNombre: "Administración",
        subcentro: "01",
        subcentroNombre: e.area,
        area: e.area,
        cargo: e.cargo,
        puc: "510515",
        tipo: porHoras ? "horas" : "salario",
      });
    }
  });
  const empleados = new Map<number, ISuplementarioEmpleado>();
  for (const l of lineas) {
    const x = empleados.get(l.empleadoId) ?? { empleadoId: l.empleadoId, cedula: l.cedula, nombre: l.nombre, area: l.area, cargo: l.cargo, horas: {}, valores: {}, totalHoras: 0, totalValor: 0 };
    const v = l.valorPorHoras ?? l.valor;
    x.horas[l.clasificacion] = (x.horas[l.clasificacion] ?? 0) + l.horas;
    x.valores[l.clasificacion] = (x.valores[l.clasificacion] ?? 0) + v;
    x.totalHoras += l.horas;
    x.totalValor += v;
    empleados.set(l.empleadoId, x);
  }
  return {
    anio,
    mes,
    clasificaciones: [...new Set(lineas.map((l) => l.clasificacion))],
    salario: lineas.filter((l) => l.tipo === "salario"),
    porHoras: lineas.filter((l) => l.tipo === "horas"),
    empleados: [...empleados.values()],
  };
}

export const INFORME_INCAPACIDADES: IInformeIncapacidades = {
  diasPorMes: Array.from({ length: 12 }, (_, i) => entre(r, 60, 180) + (i === 11 ? INCAPACIDADES.reduce((s, x) => s + x.dias, 0) : 0)),
  valorPorMes: Array.from({ length: 12 }, () => redondear(entre(r, 9, 28) * 1_000_000, 1000)),
  porTipo: contar(INCAPACIDADES.map((x) => x.tipo)),
  porDiagnostico: contar(INCAPACIDADES.map((x) => x.diagnostico)).slice(0, 6),
  porEntidad: contar(INCAPACIDADES.map((x) => x.entidad)),
};

export function certificado220(empleadoId: number, anio: number): ICertificado220 | null {
  const e = empleadoPorId(empleadoId);
  if (!e) return null;
  const meses = anio === 2026 ? 12 : 12;
  const salarios = e.salario * meses;
  const prestaciones = e.salario * 1.0;
  const cesantiasFondo = e.salario;
  const salud = Math.round(salarios * 0.04);
  const pension = Math.round(salarios * (e.salario >= 4 * SMLV_2026 ? 0.05 : 0.04));
  const retencionMensual = Array.from({ length: 12 }, () => (e.salario > 4_500_000 ? redondear((e.salario - 4_500_000) * 0.19 * (0.9 + r() * 0.2), 1000) : 0));
  const totalIngresos = salarios + prestaciones;
  return {
    empleadoId: e.id, cedula: e.cedula, nombre: e.nombre, anio,
    salarios, prestaciones, viaticos: 0, representacion: 0, otrosPagos: 0, cesantiasPagadas: 0, cesantiasFondo, totalIngresos,
    salud, pension, voluntariosRais: 0, pensionesVoluntarias: e.salario > 6_000_000 ? 2_400_000 : 0, afc: 0,
    retencion: retencionMensual.reduce((s, v) => s + v, 0), retencionMensual,
  };
}
