export type * from "@/server/domains/nomina/incapacidades/types";
export { ESTADOS_IC, TIPOS_IC } from "@/server/domains/nomina/incapacidades/types";

/** Funcionario para buscar y mostrar nombres (el backend solo devuelve id y documento). */
export interface IEmpleadoIc {
  id: number;
  cedula: string;
  nombre: string;
}
