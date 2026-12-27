/** @format */

import "server-only";
import { ACTIVOS, BANCOS, azar, elegir, entre, redondear } from "./base";
import type { IDeduccionFuncionario, IParametrosRetencion, IRangoRetencion } from "@/server/domains/retencion/types";
import type { IAccionContable, IDocumentoNel, IEmbargoPlano, ILogContable, ITransferenciaBanco } from "@/server/domains/archivos/types";

const r = azar(5252);

/* Retención ------------------------------------------------------------------------------------*/
export const PARAMETROS_RETENCION: IParametrosRetencion[] = [
  { anio: 2026, uvt: 52_374, limiteViviendaUvt: 100, limiteDependienteUvt: 32, limiteDependientePct: 0.1, limiteSaludUvt: 16, limiteAfcPct: 0.3, limiteAfcUvt: 3800, limiteRentaTrabajoUvt: 790, rentaTrabajoPct: 0.25, maxDescuentoPct: 0.4, maxDescuentoUvt: 1340 },
  { anio: 2025, uvt: 49_799, limiteViviendaUvt: 100, limiteDependienteUvt: 32, limiteDependientePct: 0.1, limiteSaludUvt: 16, limiteAfcPct: 0.3, limiteAfcUvt: 3800, limiteRentaTrabajoUvt: 790, rentaTrabajoPct: 0.25, maxDescuentoPct: 0.4, maxDescuentoUvt: 1340 },
];
/** Tabla del artículo 383 del Estatuto Tributario (rangos en UVT, tarifa en fracción). */
const TABLA_383 = [
  [0, 95, 0, 0],
  [95, 150, 0.19, 0],
  [150, 360, 0.28, 10],
  [360, 640, 0.33, 69],
  [640, 945, 0.35, 162],
  [945, 2300, 0.37, 268],
  [2300, 999_999, 0.39, 770],
] as const;
export const RANGOS_RETENCION: IRangoRetencion[] = [2026, 2025].flatMap((anio, a) =>
  TABLA_383.map(([desde, hasta, tarifa, uvtAdicionales], i) => ({ id: a * 100 + i + 1, anio, desde, hasta, tarifa, uvtAdicionales })),
);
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
