/** @format */

/** Empleado con planilla en el periodo (selector de ajustes). */
export interface IEmpleadoPila {
  id: number;
  cedula: string;
  nombre: string;
}

/** Fila de la planilla (registro tipo 02): columnas en el orden del archivo plano, valores como texto. */
export interface ILineaPila {
  id: number | null;
  empleadoId: number;
  clasificacion: string;
  valores: Record<string, string | null>;
}

/** Borrador de ajuste manual (EstructuraAportesManual). */
export interface IBorradorAporte {
  id: number;
  anio: number;
  mes: number;
  unidadId: number | null;
  /** ESTADO P: abierto; T: cerrado con el mes. */
  abierto: boolean;
  /** ESTADO_BORRADOR A: con visto bueno; P: pendiente. */
  aprobado: boolean;
  aprobadoPor: string;
  generadoPor: string;
  generadoEn: string;
  linea: ILineaPila | null;
}

export interface IRevisionBorradores {
  pendientes: IBorradorAporte[];
  aprobados: IBorradorAporte[];
}

export interface IAporteEmpleado {
  empleadoId: number;
  cedula: string;
  nombre: string;
  tipoCotizante: string;
  eps: string;
  afp: string;
  arl: string;
  pension: number;
  salud: number;
  riesgos: number;
  caja: number;
  sena: number;
  icbf: number;
  solidaridad: number;
  subsistencia: number;
}

/** Planilla de un mes para una unidad de negocio (o la de pasantes, `unidadId` null). */
export interface IPlanillaPila {
  anio: number;
  mes: number;
  unidadId: number | null;
  /** Ya existe encabezado (la planilla se generó al menos una vez). */
  generada: boolean;
  /** El mes de la unidad está cerrado: no se puede regenerar. */
  cerrada: boolean;
  /** Valores del registro tipo 01 (razón social, tipo de planilla, total de empleados, valor nómina…). */
  encabezado: Record<string, string>;
  advertencias: string[];
  empleados: IAporteEmpleado[];
}

export interface IUnidadPila {
  id: number;
  nombre: string;
  generada: boolean;
}

export interface IArchivoPila {
  nombre: string;
  /** Contenido en base64 (el plano conserva su codificación original). */
  base64: string;
}
