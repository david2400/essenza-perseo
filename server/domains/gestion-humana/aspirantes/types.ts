/** @format */

export type EstadoAspirante = "Nuevo" | "En proceso" | "Aprobado" | "Contratado" | "Rechazado";
/** Experiencia laboral; posición 1 a 3 (las tres columnas de HojaVidaAspirante en el PHP). */
export interface IExperienciaAspirante {
  posicion: number;
  empresa: string;
  cargo: string;
  ingreso: string;
  retiro: string;
  motivo: string;
  jefe: string;
  telefono: string;
  funciones: string;
}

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
  /** Códigos DANE. */
  departamentoId?: number | null;
  ciudadId?: number | null;
  nivelAcademico?: string;
  titulacion?: string;
  tarjetaProfesional?: string;
  estudiosActuales?: string;
  ofimatica?: string;
  eps?: string;
  afp?: string;
  /** "Sí", "No" o vacío. */
  deporte?: string;
  autoriza?: boolean;
  inhabilidades?: string;
  experiencias?: IExperienciaAspirante[];
  /** Datos de salud: false si el usuario no tiene permiso para verlos. */
  saludVisible?: boolean;
  fuma?: string;
  enfermedad?: string;
}

export type IAspiranteForm = Omit<IAspirante, "id" | "estado"> & { id?: number };
