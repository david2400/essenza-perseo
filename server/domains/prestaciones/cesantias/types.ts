export type { ICesantia } from "../types";

/** Unidad de la empresa y si liquida las cesantías anuales. */
export interface IUnidadLiquidaCesantias {
  id: number;
  nombre: string;
  activa: boolean;
  elegida: boolean;
}
