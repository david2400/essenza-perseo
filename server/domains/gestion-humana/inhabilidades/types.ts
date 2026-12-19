/** @format */

/**
 * Consulta mensual de inhabilidades y delitos sexuales (Inhabilidades_controller del PHP):
 * por empleado y mes se adjunta el certificado (PDF). `mesReporte` 0 = consulta de ingreso.
 */
export interface IInhabilidad {
  id: number;
  empleadoId: number;
  cedula: string;
  nombre: string;
  mes: number;
  anio: number;
  mesReporte: number;
  fechaIngreso: string | null;
  archivo: string;
}

export interface IFiltroInhabilidades {
  anio: number;
  mes: number;
}
