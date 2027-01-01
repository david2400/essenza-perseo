import type { ICotizacionAnticipo, IPendienteVacaciones } from "../types";

/* Saldos de un funcionario según los módulos de Cesantías, Primas y Vacaciones (los que siguen al PHP). */

/** Prima, cesantías o intereses en la Nómina (asentado) o en la Prenómina. `clase`: C, P, N, L... */
export interface IMovimientoPrestacion {
  asentado: boolean;
  codigo: number;
  concepto: string;
  clase: string;
  anio: number;
  mes: number;
  desde: string;
  hasta: string;
  dias: number;
  devengado: number;
  deducido: number;
}
/** Cada parte sale de un módulo con su propio permiso: si no se puede mostrar, `aviso` dice por qué y las demás siguen. */
export interface IParteSaldo<T> {
  datos: T | null;
  aviso: string;
}
export interface ISaldosPrestaciones {
  hasta: string;
  cesantias: IParteSaldo<ICotizacionAnticipo>;
  vacaciones: IParteSaldo<IPendienteVacaciones>;
  movimientos: IParteSaldo<IMovimientoPrestacion[]>;
}

/* Saldos del modelo de Periodos por contrato (`/payroll/benefits/*`). */

export interface IContratoSaldo {
  id: number;
  inicio: string;
}
export interface IPrimaLiquidada {
  id: number;
  anio: number;
  semestre: number;
  desde: string;
  hasta: string;
  basePromedio: number;
  dias: number;
  valor: number;
  referencia: string;
  liquidadaEn: string;
}
/** Estado del saldo anual: ABIERTO (acumulando), CONSOLIDADO (consignado al fondo), LIQUIDADO_RETIRO. */
export interface ISaldoCesantias {
  id: number;
  anio: number;
  cesantias: number;
  intereses: number;
  estado: string;
  ultimoPeriodoId: number | null;
  liquidadoEn: string;
  cesantiasLiquidadas: number;
  interesesLiquidados: number;
}
export interface IMovimientoSaldo {
  id: number;
  periodoId: number | null;
  tipo: string;
  dias: number | null;
  valor: number;
  desde: string;
  hasta: string;
  nota: string;
  referencia: string;
  fecha: string;
}
export interface ISaldoVacaciones {
  id: number;
  diasCausados: number;
  ultimoPeriodoId: number | null;
}
export interface IIndemnizacion {
  id: number;
  fechaRetiro: string;
  motivo: string;
  dias: number;
  valor: number;
  referencia: string;
  liquidadaEn: string;
}
export interface ISaldosContrato {
  contrato: IContratoSaldo;
  primas: IPrimaLiquidada[];
  cesantias: ISaldoCesantias[];
  vacaciones: ISaldoVacaciones | null;
  indemnizacion: IIndemnizacion | null;
}
