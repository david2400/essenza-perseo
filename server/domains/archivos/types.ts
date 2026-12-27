/** @format */

export interface ITransferenciaBanco {
  banco: string;
  cantidad: number;
  valor: number;
  estado: "Borrador" | "Generado" | "Enviado" | "Aplicado";
  archivo: string | null;
}
export interface IDiscrepancia {
  cedula: string;
  nombre: string;
  campo: string;
  volante: string;
  transferencia: string;
}
export interface IMonitorTransferencias {
  periodo: string;
  coincidencia: number;
  bancos: ITransferenciaBanco[];
  discrepancias: IDiscrepancia[];
}

export interface IEmbargoPlano {
  id: number;
  juzgado: string;
  proceso: string;
  demandante: string;
  cedula: string;
  nombre: string;
  cuentaJudicial: string;
  valor: number;
  periodo: string;
}

export interface IDocumentoNel {
  empleadoId: number;
  cedula: string;
  nombre: string;
  devengadosNel: number;
  devengadosNomina: number;
  deducidosNel: number;
  deducidosNomina: number;
  cune: string | null;
  estado: "Aceptado" | "Rechazado" | "Con inconsistencias" | "Pendiente";
  mensaje: string;
}

export interface IAccionContable {
  id: string;
  titulo: string;
  descripcion: string;
  ultimaEjecucion: string | null;
  estado: "Sin ejecutar" | "Ejecutado" | "Con errores";
}
export interface ILogContable {
  id: number;
  fecha: string;
  accion: string;
  mensaje: string;
  estado: "OK" | "Error" | "Info";
}

/** Tabla de un reporte o monitor de perseo_java (ReportTable). */
export interface ITablaReporte {
  clave: string;
  titulo: string;
  columnas: string[];
  filas: Record<string, unknown>[];
}

/** Archivo plano descargado de perseo_java. */
export interface IArchivoPlano {
  nombre: string;
  base64: string;
}

/**
 * Periodo de las transferencias como en el PHP (ArchivosPlanos): 1 y 2 quincenas, 0 prima, 99 liquidaciones
 * y C cesantías (plano de fondos).
 */
export type PeriodoTransferencia = "1" | "2" | "0" | "99" | "C";

export interface ILineaTransferencia {
  empleadoId: number;
  unidadId: number | null;
  clase: string;
  periodo: number;
  referencia: string;
  cuenta: string;
  tipoCuenta: string;
  banco: string;
  valor: number;
  tipoIdentificacion: string;
  resultado: string;
  mensaje: string;
  fechaAplicacion: string;
  motivo: string;
}

/** Error por empleado al generar un plano: si hay alguno no se generó nada. */
export interface IErrorSalida {
  error: string;
  empleadoId: number | null;
  cedula: string;
  nombre: string;
  valor: string;
}

export interface IResultadoTransferencia {
  cerrado: boolean;
  lineas: ILineaTransferencia[];
  encabezado: Record<string, string> | null;
  errores: IErrorSalida[];
  empleados: number;
  total: number;
}

export interface ILineaFondoCesantias {
  empleadoId: number;
  unidadId: number | null;
  tipoDocumento: string;
  cedula: string;
  nombre: string;
  salario: number;
  aporte: number;
  fondo: string;
}

export interface IResultadoFondoCesantias {
  cerrado: boolean;
  /** Hay cesantías duplicadas en 2020: el PHP no deja sacar el plano hasta depurarlas. */
  duplicados: boolean;
  lineas: ILineaFondoCesantias[];
}

/** Encabezado de transferencia generado en el mes (por unidad y periodo). */
export interface IEncabezadoTransferenciaMes {
  anio: number;
  mes: number;
  periodo: number;
  unidadId: number | null;
  unidad: string;
  alcance: string;
  empleados: number;
  total: number;
}

/** Plano de embargos del Banco Agrario (getDatosEmbargo). */
export interface IPlanoEmbargos {
  nombre: string;
  base64: string;
  contenido: string;
  registros: number;
}

/** Tipo de nota del documento de nómina electrónica: 0 nómina individual, 1 y 2 notas de ajuste. */
export type TipoNotaNel = 0 | 1 | 2;

export interface IResultadoGeneracionNel {
  generados: number;
  enviadosStaging: number;
  stagingActivo: boolean;
  errores: string[];
}

export interface IResumenDocumentoNel {
  numeroNomina: string;
  empleadoId: number | null;
  cedula: string;
  nombre: string;
  devengados: number;
  deducidos: number;
  comprobante: number;
  enStaging: boolean;
}

export interface IInconsistenciaNel {
  empleadoId: number | null;
  numeroNomina: string;
  devengadosNel: number;
  devengadosNomina: number;
  deducidosNel: number;
  deducidosNomina: number;
}

export interface IRespuestaEnvioNel {
  numeroNomina: string;
  codigo: number | null;
  mensaje: string;
  cune: string;
  fecha: string;
}

export interface IMonitorNel {
  documentos: IResumenDocumentoNel[];
  respuestas: IRespuestaEnvioNel[];
  inconsistencias: IInconsistenciaNel[];
  /** Conteo de registros por tabla de nómina electrónica (NOMINAEL o Perseo). */
  tablas: Record<string, number>;
  envioActivo: boolean;
}

/** Fuentes de la contabilización de nómina (EstructuraContabilidad.FUENTE). */
export type FuenteContable = "RESUNOMINA" | "CAUSACION" | "CAUSACIONSYSPARA";

export interface IEncabezadoContable {
  id: number;
  origen: string;
  fuente: string;
  consecutivo: number;
  unidadId: number | null;
  centro: string;
  codigoDocumento: string;
  numeroDocumento: string;
  fechaDocumento: string;
  tercero: string;
  estadoDocumento: number;
  descripcion: string;
  documentoSiesa: number | null;
}

export interface ILineaContable {
  id: number | null;
  fuente: string;
  encabezadoId: number | null;
  empleadoId: number | null;
  conceptoId: number | null;
  cuenta: string;
  unidadNegocio: string;
  centro: string;
  subcentro: string;
  tercero: string;
  naturaleza: string;
  valor: number;
  descripcion: string;
  estado: string;
}

export interface IResultadoContable {
  cerrado: boolean;
  encabezados: IEncabezadoContable[];
  lineas: ILineaContable[];
  agrupado: ILineaContable[];
  advertencias: string[];
}

export interface IMigracionSiesa {
  encabezadoId: number;
  fuente: string;
  anio: number;
  mes: number;
  documentoSiesa: number | null;
  omitido: boolean;
}
