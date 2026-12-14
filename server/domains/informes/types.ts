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

/** Horas suplementarias del periodo por funcionario (`Suplementarios`). */
export interface ISuplementario {
  empleadoId: number;
  cedula: string;
  nombre: string;
  area: string;
  cargo: string;
  hed: number;
  hen: number;
  rn: number;
  hefd: number;
  hefn: number;
  rdf: number;
  valor: number;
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
