/** @format */

/** Permiso de un usuario (por su empleado) sobre un centro y subcentro contable. 0 = todos. */
export interface IPermisoCentro {
  id: number;
  empleadoId: number;
  cedula: string;
  usuarioId: number | null;
  centro: number;
  subcentro: number;
  activo: boolean;
}
