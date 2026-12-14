/** @format */

/** Personal asignado a un servicio de la clínica (ServiciosClinica del PHP). */
export interface IAsignacionServicio {
  id: number;
  servicio: string;
  empleadoId: number;
  cedula: string;
  nombre: string;
  cargo: string;
  estado: "A" | "I";
  fechaAdicion: string;
  usuario: string;
}
