/** @format */

export type EstadoAspirante = "Nuevo" | "En proceso" | "Aprobado" | "Contratado" | "Rechazado";
export interface IAspirante {
  id: number;
  nombre: string;
  cedula: string;
  celular: string;
  correo: string;
  vacante: string;
  fechaNacimiento: string;
  psicologo: string;
  estado: EstadoAspirante;
  fechaRegistro: string;
  /** Nombres por separado (ApplicantRequestDto los exige así). */
  nombre1?: string;
  nombre2?: string;
  apellido1?: string;
  apellido2?: string;
  tipoDocumento?: string;
  sexo?: string;
  direccion?: string;
  estadoCivil?: string;
}

export type IAspiranteForm = Omit<IAspirante, "id" | "estado"> & { id?: number };
