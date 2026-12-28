/** @format */

/** Solicitud pendiente de ActualizacionEmpleados (lo que propuso el empleado y aún no se aplica). */
export interface IActualizacion {
  id: number;
  empleadoId: number | null;
  cedula: string;
  nombre: string;
  unidad: string;
  area: string;
  cargo: string;
  fecha: string;
}
export interface ICambioDato {
  campo: string;
  actual: string;
  nuevo: string;
}
/** Detalle para aplicar: valores propuestos frente a la hoja de vida actual. */
export interface IDetalleActualizacion {
  id: number;
  empleadoId: number | null;
  cedula: string;
  nombre: string;
  fecha: string;
  cambios: ICambioDato[];
}
/** Estudio registrado por el empleado y pendiente de aprobación de talento humano. */
export interface IEstudioPendiente {
  estudioId: number;
  empleadoId: number;
  cedula: string;
  tipo: string;
  titulo: string;
  institucion: string;
  periodos: number | null;
  tipoPeriodo: string;
  finalizado: boolean;
  unidad: string;
  area: string;
  cargo: string;
}
