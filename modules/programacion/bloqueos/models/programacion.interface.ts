export type { IBloqueo, INuevoBloqueo, IEmpleadoProgramado, IFiltroProgramados, IProgramadorTurnos, IReemplazoNomenclatura } from "@/server/domains/programacion/types";

export interface IEmpleadoProgramacion {
  id: number;
  cedula: string;
  nombre: string;
  cargo: string;
}
