export type { IIncapacidad } from "../types";

/* Cartera de incapacidades (`/payroll/incapacity-receivables`, Incapacidad_controller::cartera del PHP) ------*/

/** 1 enfermedad, 2 profesional (ARL), 3 licencia de maternidad, 4 incapacidad empresa (tipoIc() del PHP). */
export type TipoIc = 1 | 2 | 3 | 4;
export const TIPOS_IC: { valor: TipoIc; texto: string }[] = [
  { valor: 1, texto: "Enfermedad (1)" },
  { valor: 2, texto: "Profesional (2)" },
  { valor: 3, texto: "Licencia (3)" },
  { valor: 4, texto: "Incapacidad Empresa (4)" },
];
/** Estados de la incapacidad en la gestión de cartera ($estadosIc del PHP). */
export type EstadoIc = "PA" | "AB";
export const ESTADOS_IC: { valor: EstadoIc; texto: string }[] = [
  { valor: "PA", texto: "Cartera Pagada" },
  { valor: "AB", texto: "Cartera con saldo pendiente" },
];
/** Estado del pago en CarteraIc: G grabado, C cruzado, CC cruzado y confirmado, I anulado. */
export type EstadoPagoIc = "G" | "C" | "CC";

export interface IAdministradora {
  id: number;
  tipo: string;
  nombre: string;
}
/** Incapacidad raíz (ISNULL(IdNov, Id)) con lo pagado en nómina y el saldo por cobrar. */
export interface IIcPendiente {
  raizId: number;
  empleadoId: number;
  inicio: string;
  fin: string;
  dias: number;
  pagado: number;
  saldo: number;
  estadoIc: string;
  observacion: string;
  diagnostico: string;
}
export interface IPagoManualIc {
  empleadoId: number;
  inicioIc: string;
  tipo: TipoIc;
  administradoraId: number;
  valor: number;
  observacion: string;
}
export interface IResultadoPagoIc {
  carteraId: number;
  empleadoId: number;
  estado: string;
  raizId: number | null;
  saldo: number | null;
  estadoIc: string | null;
}
export interface IVerificacionArchivoIc {
  lineas: number;
  total: number;
  errores: number;
  lineasError: string[];
  advertencias: string[];
}
/** Registro de CarteraIc (pago grabado, cruzado o de gestión). */
export interface IPagoIc {
  id: number;
  administradoraId: number | null;
  administradora: string;
  tipo: number;
  empleadoId: number;
  cedula: string;
  inicioIc: string;
  dias: number | null;
  raizId: number | null;
  valor: number;
  saldo: number | null;
  observacion: string;
  pagadoEn: string;
  estado: string;
  novedadCruceId: number | null;
  creadoPor: string;
  creadoEn: string;
}
export interface IConfirmacionIc {
  raizId: number;
  empleadoId: number;
  cedula: string;
  clase: string;
  inicio: string;
  fin: string;
  dias: number;
  estadoIc: string;
  pagadoNomina: number;
  abonado: number;
  abonos: number;
  saldo: number;
  fechaSugerida: string;
}
export interface IConfirmarIc {
  raizId: number;
  conceptoId: number;
  fecha: string;
}
export interface IResultadoConfirmacionIc {
  raizId: number;
  novedadId: number | null;
  saldo: number;
}
export interface IFiltroGestionIc {
  estadoIc: EstadoIc;
  eps: number[];
  arl: number[];
  centro: string;
  subcentro: string;
  tipo: TipoIc | null;
  desde: string;
  hasta: string;
}
export interface IGestionIc {
  empleadoId: number;
  cedula: string;
  novedadId: number;
  novedadPrincipalId: number | null;
  tipoIc: number | null;
  clase: string;
  observacion: string;
  inicio: string;
  fin: string;
  inicioReal: string;
  finReal: string;
  pagadoNomina: number;
  total: number;
  cobrado: number;
  eps: string;
  arl: string;
  centro: string;
  subcentro: string;
  dias: number | null;
}
export interface IPagoGestionIc {
  empleadoId: number;
  valor: number;
  observacion: string;
  fechaPago: string;
  pagadaTotal: boolean;
}
export interface IFilaReporteIc {
  estado: string;
  empleadoId: number;
  cedula: string;
  novedadId: number;
  novedadPrincipalId: number | null;
  prorrogaDe: number | null;
  unidad: string;
  area: string;
  origen: string;
  transito: string;
  clase: string;
  inicio: string;
  fin: string;
  dias: number;
  inicioReal: string;
  finReal: string;
  diagnostico: string;
  observacion: string;
  documentoIc: string;
  valor: number;
  abonado: number;
  saldo: number;
  estadoIc: string;
  creadoPor: string;
  creadoEn: string;
}
/** Indicador por tipo: pendiente en el rango frente al total desde 2019, con el semáforo del PHP. */
export interface IKpiCarteraIc {
  tipo: number;
  cantidad: number;
  valor: number;
  cantidadTotal: number;
  valorTotal: number;
  pctCantidad: number | null;
  pctValor: number | null;
  colorCantidad: string | null;
  colorValor: string | null;
}
export interface IReporteCarteraIc {
  filas: IFilaReporteIc[];
  kpis: IKpiCarteraIc[];
}
