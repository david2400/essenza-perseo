/** @format */

import type { IEmpleado } from "../empleados/types";

export interface ICambioDato {
  campo: string;
  actual: string;
  nuevo: string;
}
export interface IActualizacion {
  id: number;
  empleado: IEmpleado;
  fecha: string;
  estado: "Pendiente" | "Aprobado" | "Rechazado";
  cambios: ICambioDato[];
}
