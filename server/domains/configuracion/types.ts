/** @format */

export interface IParametroNomina {
  id: string;
  grupo: "Salarios" | "Seguridad social" | "Parafiscales" | "Jornada y recargos" | "Prestaciones" | "Retención" | "Indemnizaciones";
  nombre: string;
  valor: number;
  unidad: "$" | "%" | "horas" | "días" | "factor" | "UVT" | "sí/no";
  /** Descripción del parámetro en perseo_java (fuente legal). */
  descripcion?: string;
}
export interface IParametrosAnio {
  anio: number;
  vigente: boolean;
  parametros: IParametroNomina[];
}

export interface IFechaCierre {
  anio: number;
  mes: number;
  quincena: 1 | 2;
  inicioCorte: string;
  finCorte: string;
  estado: "Abierto" | "Cerrado";
}
