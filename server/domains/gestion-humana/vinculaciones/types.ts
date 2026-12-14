/** @format */

export type EstadoVinculacion = "Solicitada" | "VoBo jefe" | "Gestión humana" | "Contratado" | "Rechazada";
export const ETAPAS_VINCULACION: EstadoVinculacion[] = ["Solicitada", "VoBo jefe", "Gestión humana", "Contratado"];
export interface IVinculacion {
  id: number;
  fecha: string;
  solicitante: string;
  unidad: string;
  area: string;
  cargo: string;
  tipoContrato: string;
  motivo: string;
  candidato: string;
  cedula: string;
  fechaInicio: string;
  salario: number;
  estado: EstadoVinculacion;
}
