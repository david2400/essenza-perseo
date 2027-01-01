/*
 * Préstamos: descuentos por cuotas de Novedades (`/payroll/employee-novelties`, concepto DDN con total y número de
 * cuotas), que es lo que descuenta Prenómina. Los "anteriores" son los de `/payroll/loans`, que solo descuenta Periodos.
 */

export interface IConceptoPrestamo {
  id: number;
  codigo: string;
  nombre: string;
}
export interface IPrestamo {
  id: number;
  conceptoId: number;
  concepto: string;
  total: number;
  cuota: number;
  cuotas: number;
  saldo: number;
  estado: "Pendiente" | "Activo" | "Saldado" | "Terminado";
  inicio: string;
  documento: string;
  observacion: string;
  /** Sin cuotas descontadas: se puede anular. */
  anulable: boolean;
  /** Con cuotas descontadas: se puede dejar de descontar. */
  terminable: boolean;
}
export interface IPagoPrestamo {
  anio: number;
  mes: number;
  periodo: number;
  /** N nómina, P prima. */
  clase: string;
  fecha: string;
  valor: number;
}
export interface IPrestamoAnterior {
  id: number;
  conceptoId: number;
  total: number;
  cuota: number;
  saldo: number;
  estado: string;
  abiertoEn: string;
  motivo: string;
}
export interface IPrestamosEmpleado {
  prestamos: IPrestamo[];
  /** `null` si el usuario no tiene permiso para verlos. */
  anteriores: IPrestamoAnterior[] | null;
}
export interface INuevoPrestamo {
  empleadoId: number;
  conceptoId: number;
  total: number;
  cuota: number;
  inicio: string;
  /** N nómina, P prima, NP ambas. */
  afectaEn: string;
  documento: string;
  observacion: string;
}
