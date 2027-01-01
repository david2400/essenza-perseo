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
  /** Saldo que dejó el último anticipo ("Saldo anterior" del PHP); 0 si no hay anticipos. */
  cesantiasAnterior: number;
  interesesAnterior: number;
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
  /** Campos manuales del formulario del PHP (embargo_cesantias / embargo_interes). */
  embargoCesantias: number;
  embargoIntereses: number;
  observacion: string;
  memorando: string;
}

/* Consultas de cesantías y primas (`/payroll/social-benefits`, CesantiasYPrimas del PHP) ----------------------*/
/** Prenómina (DRAFT) o nómina asentada (POSTED); "fuente" en el PHP. */
export type FuentePrestacion = "DRAFT" | "POSTED";
/** Concepto 37 cesantías, 32 intereses, 31 prima. */
export type ConceptoPrestacion = "SEVERANCE" | "INTEREST" | "PREMIUM";

export interface IFiltroPrestacion {
  anio: number;
  semestre?: number;
  unidadId?: number | null;
  fuente: FuentePrestacion;
}

export interface IUnidadCesantias {
  unidadId: number;
  unidad: string;
  cesantias: number;
  intereses: number;
  cantidadCesantias: number;
  cantidadIntereses: number;
}
export interface IResultadoCesantias {
  unidades: IUnidadCesantias[];
  cantidadCesantias: number;
  cantidadIntereses: number;
}
export interface IUnidadPrima {
  unidadId: number;
  unidad: string;
  valor: number;
  cantidad: number;
}
export interface IResultadoPrimas {
  unidades: IUnidadPrima[];
  total: number;
  cantidad: number;
  pendientes: { unidadId: number; unidad: string; cantidad: number }[];
}
export interface IAreaPrestacion {
  unidadId: number;
  areaId: number;
  area: string;
  valor: number;
  personas: number;
}
export interface IPersonaAreaPrestacion {
  empleadoId: number;
  cedula: string;
  nombre: string;
  inicioContrato: string;
  valor: number;
  cantidad: number;
  salario: number;
}
export interface IPendientePrima {
  empleadoId: number;
  cedula: string;
  nombre: string;
  inicioContrato: string;
  finContrato: string;
  salario: number;
  tipoContrato: string;
  inicioUltimoPeriodo: string;
  finUltimoPeriodo: string;
}
export interface IFilaListadoPrestacion {
  empleadoId: number;
  cedula: string;
  nombre: string;
  unidad: string;
  area: string;
  cargo: string;
  salario: number;
  inicioContrato: string;
  devengado: number;
  deducido: number;
  cesantias: number;
  intereses: number;
  cantidad: number;
}
export interface ILineaPrestacion {
  concepto: string;
  fechaMovimiento: string;
  desde: string;
  hasta: string;
  cantidad: number;
  devengado: number;
  deducido: number;
  novedadId: number | null;
}
export interface IDetallePrestacion {
  empleadoId: number;
  tipo: "C" | "P";
  diasTrabajados: { desde: string; hasta: string; dias: number; baseSalario: string; salario: number } | null;
  lineas: ILineaPrestacion[];
  embargos: ILineaPrestacion[];
  deducciones: ILineaPrestacion[];
  anticipos: { fechaSolicitud: string; desde: string; hasta: string; salarioBase: number; cesantiasPagadas: number; cesantiasAcumuladas: number; interesesAcumulados: number }[];
  licencias: { desde: string; hasta: string; cantidad: number; concepto: string; novedadId: number | null }[];
  promedio: { codigo: number | null; concepto: string; meses: Record<number, number> }[];
  totalesMes: Record<number, number>;
  promedioMensual: number;
  promedioConSalario: boolean;
}
/** Candidato a quinquenio o prima extralegal; `valor` es el propuesto (editable). */
export interface ICandidatoBonificacion {
  empleadoId: number;
  cedula: string;
  nombre: string;
  anios: number;
  inicioContrato: string;
  salario: number;
  valor: number;
}
export interface IGrabarBonificacion {
  fechaAfecta: string;
  anio: number;
  semestre?: number;
  items: { empleadoId: number; valor: number }[];
}
export interface IResultadoBonificacion {
  creadas: number;
  mensaje: string;
}

/* Vacaciones (`/payroll/vacations`, Vacaciones_controller del PHP) -------------------------------------------*/
export type OperadorPeriodos = "<" | "<=" | "=" | ">=" | ">";

export interface IFiltroPendientesVacaciones {
  hasta: string;
  empleadoId?: number | null;
  unidades: number[];
  periodos?: number | null;
  operador?: OperadorPeriodos;
}
export interface IPendienteVacaciones {
  estado: string;
  empleadoId: number;
  cedula: string;
  nombre: string;
  unidad: string;
  area: string;
  cargo: string;
  inicioContrato: string;
  inicioUltimoPeriodo: string;
  finUltimoPeriodo: string;
  diasPendientes: number;
  periodos: number;
  /** Días a disfrutar sugeridos y máximos (floor(periodos) × 15 + días pendientes en el PHP). */
  dias: number;
}
export interface IFechaFinVacaciones {
  fechaFin: string;
  dias: number;
}
export interface IVacacionAProgramar {
  empleadoId: number;
  tipo: "DAYS" | "MONEY";
  inicio: string;
  fin: string;
  dias: number;
}
export interface IVacacionSinDisfrutar {
  novedadId: number | null;
  empleadoId: number;
  nombre: string;
  cedula: string;
  inicio: string;
  fin: string;
  diasPagos: number;
  diasDisfrutados: number;
  inicioPeriodo: string;
  finPeriodo: string;
  tipo: string;
  novedadVacacionId: number | null;
}
export interface ICandidatoReintegro {
  novedadId: number;
  empleadoId: number;
  cedula: string;
  nombre: string;
  inicio: string;
  fin: string;
  diasPagos: number;
}
export interface IReintegro {
  empleadoId: number;
  novedadId: number;
  inicio: string;
  fin: string;
  dias: number;
}
export interface IFilaReporteVacaciones {
  cedula: string;
  vacacionId: number | null;
  nombre: string;
  inicioPeriodo: string;
  finPeriodo: string;
  diasPendientes: number;
  periodoModificado: string;
  dias: number;
  novedadVacacionId: number | null;
  inicioDisfrute: string;
  finDisfrute: string;
}
export interface IFilaReporteAsentadas {
  estado: string;
  cedula: string;
  nombre: string;
  unidad: string;
  area: string;
  novedadId: number | null;
  inicio: string;
  fin: string;
  diasPendientes: number;
  pagado: number;
  inicioPeriodoPagado: string;
  finPeriodoPagado: string;
}
export interface IFilaProgramacionJefe {
  programacionId: number;
  empleadoId: number;
  cedula: string;
  nombre: string;
  cargo: string;
  area: string;
  inicioContrato: string;
  inicioPeriodo: string;
  finPeriodo: string;
  diasPendientes: number;
  inicioUltimoDisfrute: string;
  finUltimoDisfrute: string;
  periodos: number;
  fechaInicio: string;
  estadoTexto: string;
  estado: string;
  creadoPor: string;
  creadoEn: string;
}
export interface IProgramacionJefe {
  alcance: string;
  estado: string;
  diasMinimos: number;
  filas: IFilaProgramacionJefe[];
}
