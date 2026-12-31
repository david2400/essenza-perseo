/** @format */

export type EtapaAprendiz = "LECTIVA" | "PRODUCTIVA";

/** Periodo de aprendiz (AprendizPeriodo del PHP, apprentice_period): una fila por empleado. */
export interface IPeriodoAprendiz {
  id: number;
  empleadoId: number;
  cedula: string;
  etapa: EtapaAprendiz;
  /** Porcentaje del salario, 1..100 con 2 decimales. */
  porcentaje: number;
  inicio: string | null;
  fin: string | null;
  activo: boolean;
}
export interface IDatosPeriodoAprendiz {
  empleadoId: number;
  etapa: EtapaAprendiz;
  porcentaje: number;
  inicio: string | null;
  fin: string | null;
  activo: boolean;
}
