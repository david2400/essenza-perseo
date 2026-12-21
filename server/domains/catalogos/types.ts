/** @format */

/**
 * Catálogos de apoyo para formularios y filtros. En perseo_java viven en el módulo `catalog`
 * (/catalogs/business-units, areas, job-positions, cost-centers, banks, work-schedules…).
 */
export interface ICentroOperacion {
  codigo: string;
  nombre: string;
  subcentros: string[];
}

export interface ICatalogos {
  unidades: string[];
  areas: string[];
  cargos: string[];
  ciudades: string[];
  eps: string[];
  afp: string[];
  cesantias: string[];
  arl: string[];
  cajas: string[];
  bancos: string[];
  tiposContrato: string[];
  jornadas: string[];
  centros: ICentroOperacion[];
  motivosRetiro: string[];
  /** Centros de trabajo ARL (CentroTrabajoId del PHP). */
  centrosTrabajo: string[];
  /** Planes de cuentas que aplican (PucAfecta del PHP): valor = código, texto = nombre. */
  planesCuenta: { valor: string; texto: string }[];
}
