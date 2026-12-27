export type { ITablaReporte } from "@/server/domains/archivos/types";
import type { ITablaReporte } from "@/server/domains/archivos/types";

/** Fuente del reporte de nómina (verificarFuente del PHP): nómina asentada, prenómina o programación de turnos. */
export type FuenteNomina = "PAYROLL" | "DRAFT" | "SCHEDULE";
/** Mostrar conceptos: todos, solo devengados o solo deducidos. */
export type NaturalezaReporte = "ALL" | "EARNED" | "DEDUCTED";

export interface IFiltroNominaReporte {
  anio: number;
  mes: number;
  unidadId: number | null;
  fuente: FuenteNomina | null;
  /** Ids de concepto del legado (id_concepto del reporte). */
  conceptos: number[];
  incluir: boolean;
  naturaleza: NaturalezaReporte;
}

export interface IReporteNomina {
  /** Fuente usada: la elegida o la que resolvió el backend. */
  fuente: FuenteNomina | null;
  tabla: ITablaReporte;
}

export interface IFiltroResumenAnual {
  unidadId: number | null;
  empleados: number[];
  desde: string;
  hasta: string;
  soloContratoActual: boolean;
  soloActivos: boolean;
}

export interface IFiltroNominaContable {
  anio: number;
  mes: number;
  unidadId: number | null;
  /** RESUNOMINA, CAUSACION, CAUSACIONSYSPARA o null (todas). */
  fuente: string | null;
  conceptos: number[];
  incluir: boolean;
  naturaleza: NaturalezaReporte;
  centros: string[];
}

export interface IFiltroNovedadesPagadas {
  unidades: number[];
  estados: string[];
  tiposConcepto: string[];
  conceptos: number[];
  /** 0 todos, 1 pagado 100%, 2 abonado, 3 sin abono. */
  nomina: 0 | 1 | 2 | 3;
}

export interface IFiltroListadoNovedades {
  unidades: number[];
  areas: number[];
  empleadoId: number | null;
  estados: string[];
  conceptos: number[];
}

/** Conceptos parametrizados de la estadística 2005A (salario, prestacional y bonificaciones). */
export interface IParametrosEstadistica {
  salario: number[];
  prestacional: number[];
  bonificaciones: number[];
}

export interface IFiltroDetalleEstadistica {
  desde: string;
  hasta: string;
  centro: number;
  subcentro: number;
  tipoVinculacion: string;
  sexo: string;
  nivel: number;
}
