/** @format */

/** Grupo de conceptos (GrupoConceptos del PHP, payroll_concept_group). Se identifica por su código. */
export interface IGrupoConceptos {
  codigo: number;
  nombre: string;
  activo: boolean;
}
export interface IConceptoGrupo {
  conceptoId: number | null;
  codigo: number | null;
  nombre: string;
}
export interface IGrupoConceptosDetalle extends IGrupoConceptos {
  conceptos: IConceptoGrupo[];
}

/** EC: empleado y conceptos · ET: empleado · CCS: centro/subcentro y conceptos · CST: centro/subcentro. */
export type TipoDistribucion = "EC" | "ET" | "CCS" | "CST";
export const TIPOS_DISTRIBUCION: { valor: TipoDistribucion; texto: string; empleado: boolean; conceptos: boolean }[] = [
  { valor: "EC", texto: "Empleado y conceptos", empleado: true, conceptos: true },
  { valor: "ET", texto: "Empleado (todos los conceptos)", empleado: true, conceptos: false },
  { valor: "CCS", texto: "Centro y subcentro con conceptos", empleado: false, conceptos: true },
  { valor: "CST", texto: "Centro y subcentro (todos los conceptos)", empleado: false, conceptos: false },
];

export interface ILineaDistribucion {
  centro: string;
  subcentro: string;
  porcentaje: number;
  plan: number | null;
}
/** Distribución contable activa (Distribucion del PHP), con su detalle de centros y porcentajes. */
export interface IDistribucion {
  id: number;
  tipo: TipoDistribucion;
  empleadoId: number | null;
  cedula: string;
  conceptoId: number | null;
  conceptoCodigo: number | null;
  conceptoNombre: string;
  centro: string;
  subcentro: string;
  /** I: indefinida · U: única (año y mes). */
  frecuencia: "I" | "U";
  anio: number | null;
  mes: number | null;
  detalle: ILineaDistribucion[];
}
export interface INuevaDistribucion {
  tipo: TipoDistribucion;
  empleadoId: number | null;
  conceptoIds: number[];
  centro: string;
  subcentro: string;
  frecuencia: "I" | "U";
  anio: number | null;
  mes: number | null;
  detalle: ILineaDistribucion[];
}

/** Plan de cuentas que aplica (PucAfecta del PHP); el código es el que guarda la hoja de vida del empleado. */
export interface IPlanCuentas {
  codigo: number;
  nombre: string;
}
/** Grupo de conceptos, o concepto sin grupo (con abreviado), al que se le asigna una cuenta. */
export interface IFilaPlan {
  grupoId: number;
  abreviado: string;
  nombre: string;
}
/** Cuentas de una fila del plan (PucAfectaDetalle). Sin cuenta, la fila no se guarda. */
export interface ILineaPlan {
  grupoId: number;
  abreviado: string;
  cuenta: string;
  naturaleza: "" | "D" | "C";
  centro: string;
  subcentro: string;
  contrapartida: string;
  centroContrapartida: string;
  subcentroContrapartida: string;
}
export interface IPlanCuentasDetalle extends IPlanCuentas {
  lineas: ILineaPlan[];
}
export interface IPlanCuentasForm {
  nombre: string;
  lineas: ILineaPlan[];
}

export interface IConceptoContable {
  id: number;
  codigo: string;
  nombre: string;
}
export interface ICentroContable {
  codigo: string;
  nombre: string;
  subcentros: { codigo: string; nombre: string }[];
}
