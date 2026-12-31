/** @format */

/** Agrupación del reporte: por área, por servicio (centro-subcentro) o por jefe. */
export type AgrupacionHoras = "area" | "servicio" | "jefe";
/** valor: tipos area1/servicio1/jefe1 · horas: area2/servicio2/jefe2 (ReporteHoras del PHP). */
export type MedidaHoras = "valor" | "horas";

export interface IFiltroHorasEjecucion {
  anio: number;
  mes: number;
  agrupar: AgrupacionHoras;
  medida: MedidaHoras;
}
export interface IConceptoHorasEjecucion {
  concepto: string;
  ejecutado: number;
  programado: number;
}
export interface IGrupoHorasEjecucion {
  grupo: string;
  nombre: string;
  ejecutado: number;
  programado: number;
  /** Ejecución × 100 / programación − 100, tope 100; null sin programación. */
  porcentaje: number | null;
  conceptos: IConceptoHorasEjecucion[];
}
export interface IReporteHorasEjecucion {
  titulo: string;
  ejeY: string;
  conceptos: string[];
  grupos: IGrupoHorasEjecucion[];
}
