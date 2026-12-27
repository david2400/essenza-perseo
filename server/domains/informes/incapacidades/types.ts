export type { IConteo, IInformeIncapacidades } from "../types";

/* Informe de incapacidades (`/payroll/incapacity-receivables/reports/*`, Incapacidad_controller::Incapacidades) */

/** Interfaz del PHP: sin el permiso PAYROLL.INTERFACE_ALL el backend usa el área del usuario. */
export type AlcanceIc = "todo" | "clinica" | "caja" | "area" | "unidad";
export const ALCANCES_IC: { valor: AlcanceIc; texto: string }[] = [
  { valor: "todo", texto: "Toda la empresa" },
  { valor: "clinica", texto: "Clínica" },
  { valor: "caja", texto: "Caja (sin clínica)" },
  { valor: "area", texto: "Mi área" },
  { valor: "unidad", texto: "Mi unidad" },
];
/** Cantidad y valor por mes y clase (Profesional, Empresa: 2 días o menos, Enfermedad). */
export interface IMensualIc {
  anio: number;
  mes: number;
  clase: string;
  cantidad: number;
  valor: number;
}
export interface IPoblacionIc {
  clase: string;
  cantidad: number;
}
export interface IPoblacionMesIc {
  anio: number;
  mes: number;
  tipoIc: number | null;
  cantidad: number;
}
export interface IDetalleIc {
  empleadoId: number;
  cedula: string;
  area: string;
  cargo: string;
  inicio: string;
  fin: string;
  dias: number;
  tipoProfesional: string;
  clase: string;
  diagnostico: string;
  anio: number;
  mes: number;
  creadoEn: string;
  creadoPor: string;
}
export interface IInformeIc {
  alcance: AlcanceIc;
  mensual: IMensualIc[];
  poblacionMes: IPoblacionMesIc[];
  detalle: IDetalleIc[];
}
