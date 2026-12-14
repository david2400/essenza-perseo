/** @format */

export type Subsistema = "Salud" | "Pensión" | "ARL" | "Caja" | "SENA/ICBF";
export interface IAporteAdministradora {
  subsistema: Subsistema;
  codigo: string;
  nit: string;
  nombre: string;
  afiliados: number;
  aporte: number;
}
export interface IResumenPila {
  anio: number;
  mes: number;
  planilla: "E" | "K";
  estado: "Sin procesar" | "Procesada" | "Pagada";
  administradoras: IAporteAdministradora[];
  alertas: { texto: string; cantidad: number }[];
}

export interface IRegistroAporte {
  empleadoId: number;
  cedula: string;
  nombre: string;
  ibcSalud: number;
  salud: number;
  ibcPension: number;
  pension: number;
  arl: number;
  caja: number;
}
export interface IBorradorPila {
  id: number;
  periodo: string;
  planilla: "E" | "K";
  totalAportes: number;
  creadoPor: string;
  fecha: string;
  estado: "Pendiente" | "Con VoBo";
  registros: IRegistroAporte[];
}
