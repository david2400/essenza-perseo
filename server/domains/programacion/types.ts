/** @format */

/** Códigos de turno de la programación (Programacion del PHP). */
export const TURNOS = {
  M: { texto: "Mañana", horas: 6, inicio: "07:00", fin: "13:00" },
  T: { texto: "Tarde", horas: 6, inicio: "13:00", fin: "19:00" },
  N: { texto: "Noche", horas: 12, inicio: "19:00", fin: "07:00" },
  C: { texto: "Corrido", horas: 12, inicio: "07:00", fin: "19:00" },
  D: { texto: "Descanso", horas: 0, inicio: "", fin: "" },
  V: { texto: "Vacaciones", horas: 0, inicio: "", fin: "" },
  I: { texto: "Incapacidad", horas: 0, inicio: "", fin: "" },
} as const;
export type CodigoTurno = keyof typeof TURNOS;

export interface IProgramacionEmpleado {
  empleadoId: number;
  nombre: string;
  cargo: string;
  area: string;
  /** Turno por día del mes (índice 0 = día 1). */
  dias: CodigoTurno[];
}
export interface IProgramacion {
  anio: number;
  mes: number;
  area: string;
  bloqueada: boolean;
  empleados: IProgramacionEmpleado[];
}

export interface ITotalVoBo {
  empleadoId: number;
  codigo: string;
  cedula: string;
  nombre: string;
  hed: number;
  hen: number;
  fe: number;
  hfn: number;
  hn: number;
  hefd: number;
  hefn: number;
  total: number;
  vobo: boolean;
  fechaVoBo: string | null;
}

export interface IEjecucion {
  area: string;
  grupo: string;
  tipoHora: string;
  programado: number;
  ejecutado: number;
  valor: number;
}

export interface IBloqueo {
  id: number;
  periodo: string;
  unidad: string;
  estado: "Bloqueado" | "Abierto";
  usuario: string;
  fecha: string;
}
export interface IProgramador {
  empleadoId: number;
  cedula: string;
  nombre: string;
  cargo: string;
  programador: string;
}
