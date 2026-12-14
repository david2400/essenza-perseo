/** @format */

export interface IParametrosRetencion {
  anio: number;
  uvt: number;
  limiteVivienda: number;
  limiteDependiente: number;
  porcentajeDependiente: number;
  rentaExenta: number;
  tope: number;
}
export interface IRangoRetencion {
  id: number;
  desde: number;
  hasta: number | null;
  tarifa: number;
  uvtAdicionales: number;
}
export interface IDeduccionFuncionario {
  empleadoId: number;
  cedula: string;
  nombre: string;
  interesesVivienda: number;
  medicinaPrepagada: number;
  dependientes: number;
  aportesVoluntarios: number;
  porcentajeFijo: number;
  vobo: "Pendiente" | "Aprobado" | "Rechazado";
}
export type IDeduccionForm = Pick<IDeduccionFuncionario, "empleadoId" | "interesesVivienda" | "medicinaPrepagada" | "dependientes" | "aportesVoluntarios">;
