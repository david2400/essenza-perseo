export { FLUJO_PERIODO, ACCION_PERIODO } from "../types";
export type { IPeriodo, EstadoPeriodo } from "../types";

/* Vista previa del cálculo (`POST /payroll/calculations/periods/{id}/preview`): en memoria, no persiste. */
export interface ILineaCalculo {
  conceptoId: number;
  concepto: string;
  tipo: string;
  fase: string;
  cantidad: number | null;
  base: number | null;
  tasa: number | null;
  valor: number;
  referencia: string;
}
export interface IResultadoCalculo {
  contratoId: number;
  empleadoId: number;
  devengado: number;
  deducciones: number;
  aportesEmpresa: number;
  provisiones: number;
  neto: number;
  lineas: ILineaCalculo[];
}
