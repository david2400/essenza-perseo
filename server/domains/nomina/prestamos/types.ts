/* Préstamos de nómina por contrato (`/payroll/loans`). La cuota se descuenta al liquidar la nómina. */

export interface IConceptoPrestamo {
  id: number;
  codigo: string;
  nombre: string;
}
export interface IContratoPrestamo {
  id: number;
  inicio: string;
}
export interface IPrestamo {
  id: number;
  contratoId: number;
  empleadoId: number;
  conceptoId: number;
  total: number;
  cuota: number;
  saldo: number;
  estado: string;
  abiertoEn: string;
  cerradoEn: string;
  motivo: string;
  ultimoPeriodoId: number | null;
}
export interface IMovimientoPrestamo {
  id: number;
  prestamoId: number;
  periodoId: number | null;
  tipo: string;
  valor: number;
  referencia: string;
  fecha: string;
}
export interface INuevoPrestamo {
  conceptoId: number;
  total: number;
  cuota: number;
  abiertoEn: string;
  motivo: string;
}
