/** TipoConcepto del PHP: decide los campos del formulario y las reglas que aplica perseo_java. */
export type TipoNovedad = "EMB" | "OI" | "OID" | "NR" | "LR" | "DDN" | "IC" | "LMA";

export interface IConceptoNovedad {
  id: number;
  codigo: string;
  nombre: string;
  tipo: "Devengo" | "Deducción";
  clase: TipoNovedad;
  /** El plano de este concepto trae la factura en una tercera columna. */
  conFactura: boolean;
}

export interface IFrecuencia {
  id: number;
  nombre: string;
}

export interface INovedadNomina {
  id: number;
  empleadoId: number;
  cedula: string;
  nombre: string;
  conceptoId: number;
  concepto: string;
  clase: TipoNovedad | null;
  tipo: "Devengo" | "Deducción";
  fechaInicial: string;
  fechaFinal: string | null;
  valor: number | null;
  porcentaje: number | null;
  cuota: number | null;
  /** -999: sin número de cuotas. */
  cuotas: number | null;
  saldo: number | null;
  documento: string;
  observacion: string;
  usuario: string;
  estado: "Pendiente" | "Activa" | "Terminada" | "Anulada";
  editable: boolean;
  anulable: boolean;
  terminable: boolean;
}

export interface IEmbargo {
  tipoIdDemandante: string;
  idDemandante: string;
  nombresDemandante: string;
  apellidosDemandante: string;
  cuentaJudicial: string;
  cuentaAhorros: string;
  oficinaOrigen: string;
  oficinaDestino: string;
  expediente: string;
  proceso: string;
  /** 1 alimentos, 2 juzgado, 3 fondo cooperativa, 4 prestaciones sociales. */
  tipo: number;
  descuentaSalario: boolean;
  incluyePrestaciones: boolean;
  afectaPrima: boolean;
  afectaCesantias: boolean;
  afectaVacaciones: boolean;
  soloPrima: boolean;
  soloCesantias: boolean;
  afectaPrimaSemestral: boolean;
  afectaPrimaVacaciones: boolean;
  afectaPrimaAntiguedad: boolean;
}

export interface INovedadDatos {
  empleadoId: number;
  conceptoId: number;
  fechaInicial: string;
  fechaFinal?: string | null;
  valor?: number | null;
  porcentaje?: number | null;
  cuota?: number | null;
  cuotas?: number | null;
  indefinido?: boolean;
  /** U único pago, I indefinido, DF hasta una fecha, DC por cuotas. */
  modalidad?: string | null;
  frecuencia?: number | null;
  /** T descuenta el total sin importar la fecha de grabación, P proporcional según la fecha. */
  formaDescuento?: string | null;
  /** N nómina, P prima, NP ambas. */
  afectaEn?: string | null;
  tope?: number | null;
  documento?: string;
  observacion?: string;
  tipoIncapacidad?: number | null;
  horaInicial?: string | null;
  diagnostico?: string;
  tarjetaProfesional?: string;
  accidenteTransito?: boolean;
  fechaAccidente?: string | null;
  prorrogaDe?: number | null;
  embargo?: IEmbargo | null;
}

export interface INovedadDetalle {
  novedad: INovedadNomina;
  datos: INovedadDatos;
}

export interface IPlanoDatos {
  conceptoId: number;
  fechaInicial: string;
  afectaEn: string;
  llave: "document" | "code";
  mensual: boolean;
  separador: string;
  contenido: string;
}

export interface IPlanoFila {
  fila: number;
  llave: string;
  nombre: string;
  valor: number;
  cuota: number | null;
  cuotas: number | null;
  error: string | null;
  aviso: string | null;
}
