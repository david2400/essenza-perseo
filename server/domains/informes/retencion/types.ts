export type { ICertificado220 } from "../types";

/** Las 12 casillas de ClasificacionConceptosIngresosRetencion, con la clave que usa Perseo. */
export const CASILLAS = [
  { clave: "salario", texto: "Salarios", obligatoria: true },
  { clave: "comisiones", texto: "Comisiones", obligatoria: false },
  { clave: "prestaciones_sociales", texto: "Prestaciones sociales", obligatoria: false },
  { clave: "viaticos", texto: "Viáticos", obligatoria: false },
  { clave: "otroIngreso", texto: "Otros ingresos", obligatoria: false },
  { clave: "cesantias", texto: "Cesantías", obligatoria: false },
  { clave: "totalIngreso", texto: "Total ingresos", obligatoria: true },
  { clave: "salud", texto: "Salud", obligatoria: false },
  { clave: "pension", texto: "Pensión", obligatoria: false },
  { clave: "aporteVoluntario", texto: "Aporte voluntario", obligatoria: false },
  { clave: "aporteCuentasAFC", texto: "Aportes cuentas AFC", obligatoria: false },
  { clave: "retencion", texto: "Retención", obligatoria: false },
] as const;
export type Casilla = (typeof CASILLAS)[number]["clave"];
/** Conceptos de nómina (ids) que suman en cada casilla. */
export type IClasificacionCertificado = Record<Casilla, number[]>;

export interface IConceptoCertificado {
  id: number;
  codigo: string;
  nombre: string;
}

/** Fila de IngresosYRetencion por empleado (valores tal cual los calcula Perseo, con su signo). */
export interface IFilaCertificado {
  empleadoId: number;
  cedula: string;
  nombre: string;
  inicio: string | null;
  fin: string | null;
  expedicion: string | null;
  salario: number;
  comisiones: number;
  prestaciones: number;
  viaticos: number;
  otrosIngresos: number;
  cesantias: number;
  totalIngresos: number;
  salud: number;
  pension: number;
  aporteVoluntario: number;
  afc: number;
  retencion: number;
}
export interface ICertificadoAnio {
  anio: number;
  /** true cuando el año tiene VoBo (la foto guardada en IngresosYRetencion_anio). */
  aprobado: boolean;
  filas: IFilaCertificado[];
}
