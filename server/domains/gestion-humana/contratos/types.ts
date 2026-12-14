/** @format */

/** Estados del contrato en el PHP: A activo, X en proceso de retiro, R retirado, I inactivo por otro sí. */
export type EstadoContrato = "A" | "X" | "R" | "I";
export const ESTADO_CONTRATO: Record<EstadoContrato, string> = {
  A: "Activo",
  X: "En proceso de retiro",
  R: "Retirado",
  I: "Inactivo por otro sí",
};

export interface IContrato {
  id: number;
  empleadoId: number;
  empleado: string;
  cedula: string;
  nro: number;
  otroSi: number;
  fechaInicio: string;
  fechaFin: string | null;
  tipo: string;
  jornada: string;
  salario: number;
  valorHora: number;
  unidad: string;
  area: string;
  cargo: string;
  creadoPor: string;
  fechaCreacion: string;
  fechaRetiro: string | null;
  usuarioRetiro: string | null;
  motivoRetiro: string | null;
  observacion: string;
  estado: EstadoContrato;
}

export interface IOtroSi {
  contratoId: number;
  fechaInicio: string;
  fechaFin: string | null;
  tipo: string;
  jornada: string;
  salario: number;
  unidad: string;
  area: string;
  cargo: string;
  observacion: string;
}
export interface IRetiro {
  contratoId: number;
  motivo: string;
  fechaRetiro: string;
  observacion: string;
}
