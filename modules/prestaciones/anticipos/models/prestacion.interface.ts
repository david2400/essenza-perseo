export type { IAnticipoCesantias, ICotizacionAnticipo, IMotivoAnticipo, INuevoAnticipo } from "@/server/domains/prestaciones/types";

export interface IEmpleadoAnticipo {
  id: number;
  cedula: string;
  nombre: string;
}
