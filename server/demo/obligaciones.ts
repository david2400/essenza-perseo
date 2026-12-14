/** @format */

import "server-only";
import { ACTIVOS, AFP, BANCOS, EPS, azar, elegir, entre, redondear } from "./base";
import type { IAporteAdministradora, IBorradorPila, IRegistroAporte } from "@/server/domains/seguridad-social/types";
import type { IDeduccionFuncionario, IParametrosRetencion, IRangoRetencion } from "@/server/domains/retencion/types";
import type { IAccionContable, IDocumentoNel, IEmbargoPlano, ILogContable, ITransferenciaBanco } from "@/server/domains/archivos/types";

const r = azar(5252);
const nit = () => `${entre(r, 800, 900)}${entre(r, 100, 999)}${entre(r, 100, 999)}`;

/* Seguridad social -----------------------------------------------------------------------------*/
const base = ACTIVOS.reduce((s, e) => s + e.salario, 0);
const porSub = (sub: IAporteAdministradora["subsistema"], nombres: readonly string[], tarifa: number, campo?: (e: (typeof ACTIVOS)[number]) => string): IAporteAdministradora[] =>
  nombres.map((n, i) => {
    const afiliados = campo ? ACTIVOS.filter((e) => campo(e) === n) : ACTIVOS.slice(0, i === 0 ? ACTIVOS.length : 0);
    return { subsistema: sub, codigo: `${sub.slice(0, 3).toUpperCase()}${String(10 + i * 7).padStart(3, "0")}`, nit: nit(), nombre: n, afiliados: afiliados.length, aporte: redondear(afiliados.reduce((s, e) => s + e.salario, 0) * tarifa, 100) };
  });
export const APORTES_PILA: IAporteAdministradora[] = [
  ...porSub("Salud", EPS, 0.125, (e) => e.eps),
  ...porSub("Pensión", AFP, 0.16, (e) => e.afp),
  ...porSub("ARL", ["ARL Sura"], 0.01044),
  ...porSub("Caja", ["Comfenalco Quindío"], 0.04),
  { subsistema: "SENA/ICBF" as const, codigo: "SENA", nit: "899999034", nombre: "SENA", afiliados: ACTIVOS.length, aporte: redondear(base * 0.02, 100) },
  { subsistema: "SENA/ICBF" as const, codigo: "ICBF", nit: "899999239", nombre: "ICBF", afiliados: ACTIVOS.length, aporte: redondear(base * 0.03, 100) },
].filter((a) => a.afiliados > 0);

const registros = (n: number, k: number): IRegistroAporte[] =>
  ACTIVOS.slice(k, k + n).map((e) => ({ empleadoId: e.id, cedula: e.cedula, nombre: e.nombre, ibcSalud: e.salario, salud: redondear(e.salario * 0.125, 100), ibcPension: e.salario, pension: redondear(e.salario * 0.16, 100), arl: redondear(e.salario * 0.00522, 100), caja: redondear(e.salario * 0.04, 100) }));
export const BORRADORES_PILA: IBorradorPila[] = ([
  { id: 1, periodo: "2026-12", planilla: "E", totalAportes: 0, creadoPor: "mgiraldo", fecha: "2026-12-12", estado: "Pendiente", registros: registros(24, 0) },
  { id: 2, periodo: "2026-12", planilla: "K", totalAportes: 0, creadoPor: "mgiraldo", fecha: "2026-12-12", estado: "Pendiente", registros: registros(6, 30) },
  { id: 3, periodo: "2026-11", planilla: "E", totalAportes: 0, creadoPor: "dlopez", fecha: "2026-11-11", estado: "Con VoBo", registros: registros(24, 40) },
] satisfies IBorradorPila[]).map((b) => ({ ...b, totalAportes: b.registros.reduce((s, x) => s + x.salud + x.pension + x.arl + x.caja, 0) }));

/* Retención ------------------------------------------------------------------------------------*/
export const PARAMETROS_RETENCION: IParametrosRetencion[] = [
  { anio: 2026, uvt: 52_374, limiteVivienda: 100, limiteDependiente: 32, porcentajeDependiente: 10, rentaExenta: 25, tope: 40 },
  { anio: 2025, uvt: 49_799, limiteVivienda: 100, limiteDependiente: 32, porcentajeDependiente: 10, rentaExenta: 25, tope: 40 },
];
/** Tabla del artículo 383 del Estatuto Tributario (rangos en UVT). */
export const RANGOS_RETENCION: IRangoRetencion[] = [
  { id: 1, desde: 0, hasta: 95, tarifa: 0, uvtAdicionales: 0 },
  { id: 2, desde: 95, hasta: 150, tarifa: 19, uvtAdicionales: 0 },
  { id: 3, desde: 150, hasta: 360, tarifa: 28, uvtAdicionales: 10 },
  { id: 4, desde: 360, hasta: 640, tarifa: 33, uvtAdicionales: 69 },
  { id: 5, desde: 640, hasta: 945, tarifa: 35, uvtAdicionales: 162 },
  { id: 6, desde: 945, hasta: 2300, tarifa: 37, uvtAdicionales: 268 },
  { id: 7, desde: 2300, hasta: null, tarifa: 39, uvtAdicionales: 770 },
];
export const DEDUCCIONES_RETENCION: IDeduccionFuncionario[] = ACTIVOS.filter((e) => e.salario > 4_500_000).map((e, i) => ({
  empleadoId: e.id,
  cedula: e.cedula,
  nombre: e.nombre,
  interesesVivienda: i % 3 === 0 ? redondear(entre(r, 400_000, 1_800_000), 1000) : 0,
  medicinaPrepagada: i % 2 === 0 ? redondear(entre(r, 180_000, 640_000), 1000) : 0,
  dependientes: i % 4,
  aportesVoluntarios: i % 5 === 1 ? redondear(entre(r, 300_000, 1_500_000), 1000) : 0,
  porcentajeFijo: Math.round(entre(r, 0, 900)) / 100,
  vobo: i % 6 === 0 ? "Pendiente" : "Aprobado",
}));

/* Archivos planos ------------------------------------------------------------------------------*/
export const TRANSFERENCIAS: ITransferenciaBanco[] = BANCOS.map((b, i) => {
  const xs = ACTIVOS.filter((e) => e.banco === b);
  return { banco: b, cantidad: xs.length, valor: redondear(xs.reduce((s, e) => s + e.salario * 0.43, 0), 100), estado: (["Generado", "Enviado", "Borrador", "Aplicado"] as const)[i % 4]!, archivo: i % 4 === 2 ? null : `${b.replace(/\s/g, "").toUpperCase()}_20261215.txt` };
}).filter((t) => t.cantidad > 0);

export const EMBARGOS_PLANO: IEmbargoPlano[] = ACTIVOS.filter((_, i) => i % 14 === 3).map((e, i) => ({
  id: i + 1,
  juzgado: elegir(r, ["Juzgado 1 Civil Municipal de Armenia", "Juzgado 3 de Familia de Armenia", "Juzgado 2 Civil Municipal de Calarcá"]),
  proceso: `63001-40-03-${String(entre(r, 1, 9)).padStart(3, "0")}-2025-${String(entre(r, 100, 999)).padStart(5, "0")}`,
  demandante: elegir(r, ["Cooperativa Avanzar", "Banco Popular", "María Elena Ruiz", "Fondo Nacional del Ahorro"]),
  cedula: e.cedula,
  nombre: e.nombre,
  cuentaJudicial: `63001${entre(r, 1000000, 9999999)}`,
  valor: redondear(e.salario * 0.2, 100),
  periodo: "2026-12 Q1",
}));

export const DOCUMENTOS_NEL: IDocumentoNel[] = ACTIVOS.map((e, i) => {
  const dev = redondear(e.salario * 1.02, 100);
  const ded = redondear(dev * 0.08, 100);
  const inc = i % 17 === 4;
  const rech = i % 41 === 7;
  return {
    empleadoId: e.id,
    cedula: e.cedula,
    nombre: e.nombre,
    devengadosNel: inc ? dev - 12_400 : dev,
    devengadosNomina: dev,
    deducidosNel: ded,
    deducidosNomina: ded,
    cune: rech ? null : `${(e.id * 7919).toString(16)}a${(e.id * 104729).toString(16)}`,
    estado: rech ? "Rechazado" : inc ? "Con inconsistencias" : "Aceptado",
    mensaje: rech ? "Regla NIE024: el número de documento del trabajador no es válido." : inc ? "Devengados NEL difieren de la nómina (redondeo de horas extras)." : "Documento validado por la DIAN.",
  };
});

export const ACCIONES_CONTABLES: IAccionContable[] = [
  { id: "resunomina", titulo: "Resunómina", descripcion: "Resumen contable de la nómina del periodo por centro de costo.", ultimaEjecucion: "2026-12-01 08:14", estado: "Ejecutado" },
  { id: "causacion", titulo: "Causación", descripcion: "Causación de devengos y deducciones según el plan de cuentas.", ultimaEjecucion: "2026-12-01 08:20", estado: "Ejecutado" },
  { id: "causacion-ss", titulo: "Causación SS y parafiscales", descripcion: "Causación de aportes a seguridad social y parafiscales.", ultimaEjecucion: "2026-11-30 17:42", estado: "Con errores" },
  { id: "pagos-ss", titulo: "Pagos SS y parafiscales", descripcion: "Comprobante de pago de la planilla PILA.", ultimaEjecucion: null, estado: "Sin ejecutar" },
];
export const LOG_CONTABLE: ILogContable[] = [
  { id: 4, fecha: "2026-12-01 08:20", accion: "Causación", mensaje: "1.214 registros generados.", estado: "OK" },
  { id: 3, fecha: "2026-12-01 08:14", accion: "Resunómina", mensaje: "Resumen generado para 5 centros de operación.", estado: "OK" },
  { id: 2, fecha: "2026-11-30 17:42", accion: "Causación SS y parafiscales", mensaje: "Cuenta 237005 sin contrapartida para el centro 040.", estado: "Error" },
  { id: 1, fecha: "2026-11-30 17:40", accion: "Causación SS y parafiscales", mensaje: "Inicio de la causación del periodo 2026-11.", estado: "Info" },
];
