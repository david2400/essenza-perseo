/** @format */

export interface ICesantia {
  empleadoId: number;
  cedula: string;
  nombre: string;
  unidad: string;
  inicioContrato: string;
  desde: string;
  hasta: string;
  dias: number;
  salarioBase: number;
  cesantias: number;
  intereses: number;
  anticipos: number;
  fondo: string;
}

export interface IAnticipo {
  id: number;
  empleadoId: number;
  cedula: string;
  nombre: string;
  fechaSolicitud: string;
  fechaPago: string;
  motivo: string;
  valor: number;
  intereses: number;
  estado: "Solicitado" | "Aprobado" | "Pagado";
}
export interface ISaldoCesantias {
  empleadoId: number;
  saldoAnteriorCesantias: number;
  saldoAnteriorIntereses: number;
  cesantiasPeriodo: number;
  interesesPeriodo: number;
  anticipos: number;
  disponible: number;
}
export type IAnticipoForm = Pick<IAnticipo, "empleadoId" | "fechaSolicitud" | "fechaPago" | "motivo" | "valor" | "intereses">;

export interface IPrima {
  empleadoId: number;
  cedula: string;
  nombre: string;
  unidad: string;
  dias: number;
  salarioBase: number;
  /** Devengado base por mes del semestre (jul–dic o ene–jun). */
  meses: number[];
  total: number;
  prima: number;
  extralegal: number;
}
export interface IQuinquenio {
  id: number;
  empleadoId: number;
  cedula: string;
  nombre: string;
  fechaIngreso: string;
  anios: number;
  fechaCumple: string;
  valor: number;
  estado: "Pendiente" | "Pagado";
}

export interface IEstadoVacaciones {
  empleadoId: number;
  cedula: string;
  nombre: string;
  unidad: string;
  area: string;
  cargo: string;
  inicioContrato: string;
  inicioPeriodo: string;
  finPeriodo: string;
  periodosPendientes: number;
  diasPendientes: number;
}
export interface IVacacionProgramada {
  id: number;
  empleadoId: number;
  cedula: string;
  nombre: string;
  desde: string;
  hasta: string;
  diasHabiles: number;
  diasDinero: number;
  estado: "Programada" | "Asentada" | "Reintegrada";
}
export interface IPeriodoVacaciones {
  inicio: string;
  fin: string;
  disfruteDesde: string | null;
  disfruteHasta: string | null;
  diasDisfrutados: number;
  diasDinero: number;
  estado: "Disfrutado" | "Pagado" | "Pendiente" | "Anulado" | "Reintegrado";
}

/** Anticipos de cesantías (CesantiasYPrimas::anticipos del PHP) contra `/payroll/severance-advances`. */
export interface IMotivoAnticipo {
  id: number;
  nombre: string;
  contrapartida: boolean;
}
/** Liquidación al corte de la última nómina (PRO_CESANTIAS 'D'). */
export interface ICotizacionAnticipo {
  corte: string;
  baseSalario: string;
  desde: string;
  hasta: string;
  salarioBase: number;
  dias: number;
  diasSancion: number;
  cesantiasPeriodo: number;
  interesesPeriodo: number;
  cesantiasDisponible: number;
  interesesDisponible: number;
}
export interface IAnticipoCesantias {
  id: number;
  fechaSolicitud: string;
  desde: string;
  hasta: string;
  motivo: number;
  salarioBase: number;
  dias: number;
  cesantias: number;
  intereses: number;
  cesantiasPagadas: number;
  interesesPagados: number;
  observacion: string;
  creadoEn: string;
  creadoPor: string;
}
export interface INuevoAnticipo {
  motivoId: number;
  fechaSolicitud: string;
  fechaPago: string;
  cesantias: number;
  intereses: number;
  observacion: string;
  memorando: string;
}
