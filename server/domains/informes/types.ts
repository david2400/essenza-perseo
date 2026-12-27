/** @format */

import type { INovedad } from "@/server/domains/nomina/types";

/** Informes de nómina y talento humano (PHP `hvempleado`: Reportes*, Suplementarios, Incapacidad, Retencion). */

export interface IFilaReporteNovedad extends INovedad {
  area: string;
  centro: string;
  periodo: string;
}

/** Nómina mensual por área y concepto (`ReporteNomina` / `ReporteNominaContable`). */
export interface IFilaNominaArea {
  id: string;
  area: string;
  concepto: string;
  tipo: "Devengo" | "Deducción" | "Aporte empresa";
  cuenta: string;
  meses: number[];
}

export interface IConteo {
  texto: string;
  valor: number;
}
/** Estadística de funcionarios, formato 005A (`ReporteFuncionario` / `ReporteFuncionarioMes`). */
export interface IEstadisticaFuncionarios {
  total: number;
  porSexo: IConteo[];
  porEdad: IConteo[];
  porTipoContrato: IConteo[];
  porArea: IConteo[];
  porRangoSalarial: IConteo[];
  porUnidad: { unidad: string; mujeres: number; hombres: number; nomina: number }[];
  mensual: { mes: number; planta: number; ingresos: number; retiros: number }[];
}

/**
 * Fila de Programacion_Consolidado_Mes (Suplementarios del PHP). `clasificacion` "" = horas
 * ordinarias (solo en jornadas por horas). `tipo`: "salario" = jornadas que no son por horas;
 * "horas" = jornadas por horas, con `valorPorHoras`.
 */
export interface ILineaSuplementario {
  /** Posición de la fila en la respuesta (la tabla del PHP no tiene llave propia). */
  fila: number;
  empleadoId: number;
  cedula: string;
  nombre: string;
  clasificacion: string;
  porcentaje: number;
  horas: number;
  salario: number;
  valorHora: number;
  valor: number;
  valorPorHoras: number | null;
  centro: string;
  centroNombre: string;
  subcentro: string;
  subcentroNombre: string;
  area: string;
  cargo: string;
  puc: string;
  tipo: "salario" | "horas";
}
/** Totales del funcionario en el mes por clasificación. */
export interface ISuplementarioEmpleado {
  empleadoId: number;
  cedula: string;
  nombre: string;
  area: string;
  cargo: string;
  horas: Record<string, number>;
  valores: Record<string, number>;
  totalHoras: number;
  totalValor: number;
}
/** Horas suplementarias del mes (`GET /payroll/reports/supplementary`). */
export interface ISuplementarios {
  anio: number;
  mes: number;
  clasificaciones: string[];
  salario: ILineaSuplementario[];
  porHoras: ILineaSuplementario[];
  empleados: ISuplementarioEmpleado[];
}

export interface IInformeIncapacidades {
  diasPorMes: number[];
  valorPorMes: number[];
  porTipo: IConteo[];
  porDiagnostico: IConteo[];
  porEntidad: IConteo[];
}

/** Certificado de ingresos y retenciones, formulario 220 de la DIAN. */
export interface ICertificado220 {
  empleadoId: number;
  cedula: string;
  nombre: string;
  anio: number;
  salarios: number;
  prestaciones: number;
  viaticos: number;
  representacion: number;
  otrosPagos: number;
  cesantiasPagadas: number;
  cesantiasFondo: number;
  totalIngresos: number;
  salud: number;
  pension: number;
  voluntariosRais: number;
  pensionesVoluntarias: number;
  afc: number;
  retencion: number;
  retencionMensual: number[];
}
