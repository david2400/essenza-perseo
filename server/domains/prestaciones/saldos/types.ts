/* Prestaciones por contrato del motor de nómina (`/payroll/benefits/*`): saldos que alimenta la liquidación. */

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
