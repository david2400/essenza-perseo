/** @format */

export interface IInhabilidad {
  id: number;
  cedula: string;
  nombre: string;
  tipo: string;
  fechaConsulta: string;
  resultado: string;
  usuario: string;
  estado: string;
}

export type IInhabilidadForm = Pick<IInhabilidad, "cedula" | "nombre" | "tipo" | "fechaConsulta" | "resultado">;
