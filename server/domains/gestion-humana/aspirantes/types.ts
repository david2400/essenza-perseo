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
}

export type IAspiranteForm = Omit<IAspirante, "id" | "estado"> & { id?: number };
