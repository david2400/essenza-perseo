/** @format */

/**
 * Programación de turnos contra perseo_java (/payroll/schedules y /payroll/schedule-locks),
 * equivalente a Programacion_controller y ProgramacionBloqueo_controller del PHP de hvempleado.
 * Las fechas y horas llegan como LocalDateTime sin zona ("2026-12-01T07:00:00"): se leen como
 * texto para no correrlas por la zona horaria del servidor o del navegador.
 */

/* Horario ----------------------------------------------------------------------------------------*/

/** Estado del turno en Programacion: A y P cuentan; C es anulado (el VoBo no lo copia). */
export const ESTADOS_TURNO: Record<string, string> = { A: "Activo", P: "Pendiente", C: "Anulado" };

/** Un turno: intervalo de la tabla Programacion. Un día puede tener varios. */
export interface ITurno {
  id: number;
  tipo: string;
  /** "AAAA-MM-DDTHH:MM:SS" */
  inicio: string;
  fin: string;
  minutos: number;
  horaExtra: string;
  estado: string;
  cruzado: string;
  periodoCruzado: string;
  /** Usuario que dio el visto bueno de la programación; null sin VoBo. */
  voBo: string | null;
  fechaVoBo: string | null;
  voBoFinal: string | null;
  fechaVoBoFinal: string | null;
  centro: string;
  subcentro: string;
  observacion: string;
}

export interface IEmpleadoTurnos {
  empleadoId: number;
  cedula: string;
  nombre: string;
  externo: boolean;
  unidadId: number | null;
  cargoId: number | null;
  areaId: number | null;
  programadorId: number | null;
  /** Periodo bloqueado para la unidad de su contrato (getBloqueoProgramacionUnidad). */
  bloqueado: boolean;
  turnos: ITurno[];
}

export interface IProgramacionMes {
  anio: number;
  mes: number;
  empleados: IEmpleadoTurnos[];
}

export interface IFiltroHorario {
  anio: number;
  mes: number;
  unidadId: number | null;
  areaId: number | null;
  empleadoId: number | null;
}

/* Visto bueno ------------------------------------------------------------------------------------*/

export type AgruparVoBo = "jefes" | "cargos" | "servicio" | "persona";
export type EstadoVoBo = "a" | "p" | "todos";
export type TipoTrabajador = "todos" | "funcionarios" | "externos";

/** Clasificaciones de Programacion_Consolidado_Mes en el orden del PHP; "H" = clasificación vacía. */
export const CLASIFICACIONES = ["ORDINARIAS", "HED", "HEN", "HEFD", "HEFN", "HN", "HFN", "FE", "VAC", "LNR", "LR", "LMA", "IGE", "IRL", "H"] as const;

export interface IFiltroVoBo {
  anio: number;
  mes: number;
  agrupar: AgruparVoBo;
  /** false = pendientes de VoBo; true = ya aprobados (lee la copia de presupuesto). */
  aprobados: boolean;
  estado: EstadoVoBo;
  cargos: number[];
  areas: number[];
  programadores: number[];
  tipoTrabajador: TipoTrabajador;
  unidadId: number | null;
}

export interface IEmpleadoVoBo {
  empleadoId: number;
  cedula: string;
  nombre: string;
  externo: boolean;
  dias: number;
  noches: number;
  festivos: number;
  horas: Record<string, number>;
  total: number;
  voBo: string | null;
  fechaVoBo: string | null;
}

export interface IGrupoVoBo {
  id: string;
  etiqueta: string;
  empleados: number;
  horas: Record<string, number>;
  total: number;
  detalle: IEmpleadoVoBo[];
}

export interface IVoBoMes {
  anio: number;
  mes: number;
  /** Periodo de pago de las horas (mes siguiente). */
  anioPago: number;
  mesPago: number;
  aprobados: boolean;
  agrupar: AgruparVoBo;
  grupos: IGrupoVoBo[];
  totales: Record<string, number>;
  total: number;
}

/** Conteos de aprobar / quitar el VoBo (copias de presupuesto). */
export interface IResultadoVoBo {
  turnos: number;
  copiados: number;
  borrados: number;
}

/* Ejecución --------------------------------------------------------------------------------------*/

export type AgruparEjecucion = "jefes" | "cargos" | "area" | "persona";
export type FiltroVoBoFinal = "todos" | "pendiente" | "aprobado";
/** 0 = mes completo, 1 = primera quincena (1-15), 2 = segunda quincena (16-fin). */
export type Quincena = 0 | 1 | 2;

export interface IFiltroEjecucion {
  anio: number;
  mes: number;
  quincena: Quincena;
  agrupar: AgruparEjecucion;
  unidades: number[];
  voBoFinal: FiltroVoBoFinal;
}

/** Minutos programados (copia del VoBo) y ejecutados (Programacion) de un grupo en un día. */
export interface IEjecucionDia {
  grupoId: string;
  grupo: string;
  dia: string;
  programados: number;
  ejecutados: number;
}

/* Bloqueo ----------------------------------------------------------------------------------------*/

export interface IBloqueo {
  id: number;
  anio: number;
  mes: number;
  unidadId: number | null;
  /** "Todas" cuando la fila aplica a todas las unidades. */
  unidad: string;
  bloqueado: boolean;
  /** Dato nuevo de Perseo: el PHP no guardaba quién ni cuándo. Vacío en filas migradas. */
  usuario: string;
  fecha: string | null;
}

export interface INuevoBloqueo {
  anio: number;
  mes: number;
  /** null = todas las unidades (una fila general), salvo con `todas`. */
  unidadId: number | null;
  /** true = una fila por cada unidad (opción T del PHP). */
  todas: boolean;
}

/* Programadores de turnos ------------------------------------------------------------------------*/

/** Empleado que programa turnos a alguien (getProgramadoresTurnos del PHP). */
export interface IProgramadorTurnos {
  empleadoId: number;
  cedula: string;
}

/** Empleado con su programador de turnos (listarRegistrosProgramadorTurnos). */
export interface IEmpleadoProgramado {
  empleadoId: number;
  cedula: string;
  programadorId: number | null;
  programadorCedula: string;
  cargoId: number | null;
  externo: boolean;
}

export interface IFiltroProgramados {
  cargos: number[];
  areas: number[];
  programadores: number[];
  empleadoId: number | null;
}

/** Par buscar/reemplazar de la nomenclatura de jornadas (NomenclaturaJornadaTexto). */
export interface IReemplazoNomenclatura {
  buscar: string;
  reemplazar: string;
}

/** Cierres recalculados, los que no se tocaron por estar asentados y los motivos de los que fallaron. */
export interface IConsolidadoHoras {
  recalculados: number;
  asentados: number;
  errores: string[];
}
