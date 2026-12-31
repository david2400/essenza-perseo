/** @format */

/**
 * Solicitud de vinculación de personal (VinculacionPersonal del PHP): la hace un jefe y no crea
 * el empleado ni el contrato. Estado "Creado" si ya hay empleado ACTIVO con la cédula; si no, "En espera".
 */
export type EstadoVinculacion = "En espera" | "Creado";

/** Tipo de vacante del PHP: CN cargo nuevo; RE reemplazo (exige el empleado reemplazado). */
export type TipoVacante = "CN" | "RE";

export interface IVinculacion {
  id: number;
  fecha: string;
  estado: EstadoVinculacion;
  fechaContratacion: string | null;
  solicitanteId: number | null;
  solicitanteCedula: string;
  motivo: string;
  tipoVacante: string;
  reemplazadoId: number | null;
  reemplazadoCedula: string;
  cedula: string;
  candidato: string;
  celular: string;
  unidadId: number | null;
  unidad: string;
  areaId: number | null;
  area: string;
  cargoId: number | null;
  cargo: string;
  tipoContratoId: number | null;
  tipoContrato: string;
  actividad: string;
  salario: number;
  fechaInicio: string;
  duracion: string;
  programadorId: number | null;
  observacion: string;
  vobo: string;
}

export interface INuevaVinculacion {
  motivo: string;
  unidadId: number | null;
  areaId: number | null;
  cargoId: number | null;
  tipoVacante: TipoVacante;
  reemplazadoId: number | null;
  nombre1: string;
  nombre2: string;
  apellido1: string;
  apellido2: string;
  cedula: string;
  celular: string;
  tipoContratoId: number | null;
  actividad: string;
  salario: number;
  fechaInicio: string;
  duracion: string;
  observacion: string;
  programadorId: number | null;
  vobo: string;
}
