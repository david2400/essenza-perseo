/** @format */

/**
 * Tipos del módulo de nómina. Los nombres de estado siguen el PHP (`Nomina.Estado`) y los
 * endpoints de perseo_java (/api/payroll/*).
 */

export type EstadoPeriodo = "Abierto" | "Precalculado" | "Calculado" | "Validado" | "Aprobado" | "Pagado" | "Cerrado" | "Anulado";
export const FLUJO_PERIODO: EstadoPeriodo[] = ["Abierto", "Precalculado", "Calculado", "Validado", "Aprobado", "Pagado", "Cerrado"];
/** Acción que lleva al siguiente estado. */
export const ACCION_PERIODO: Partial<Record<EstadoPeriodo, string>> = {
  Abierto: "Precalcular",
  Precalculado: "Calcular",
  Calculado: "Validar",
  Validado: "Aprobar",
  Aprobado: "Marcar pagado",
  Pagado: "Cerrar",
};

export interface IPeriodo {
  id: number;
  anio: number;
  mes: number;
  quincena: 1 | 2;
  nombre: string;
  frecuencia: "Quincenal" | "Mensual";
  fechaInicio: string;
  fechaFin: string;
  empleados: number;
  devengado: number;
  deducido: number;
  neto: number;
  estado: EstadoPeriodo;
}

export interface IConceptoNomina {
  id: string;
  abreviado: string;
  nombre: string;
  tipo: "Devengo" | "Deducción";
  /** Clase de formulario que pide al ingresar la novedad. */
  clase: "general" | "horas" | "incapacidad" | "embargo" | "vacaciones" | "valor";
}

export interface INovedad {
  id: number;
  empleadoId: number;
  cedula: string;
  nombre: string;
  concepto: string;
  tipo: "Devengo" | "Deducción";
  fechaInicial: string;
  fechaFinal: string | null;
  cantidad: number;
  valor: number;
  documento: string;
  observacion: string;
  usuario: string;
  /** NoveltyStatus de perseo_java: PENDIENTE, APROBADA, RECHAZADA, APLICADA, ANULADA. */
  estado: "Pendiente" | "Aprobada" | "Rechazada" | "Aplicada" | "Anulada";
}

export interface IPrenominaFila {
  empleadoId: number;
  cedula: string;
  nombre: string;
  cargo: string;
  area: string;
  salario: number;
  devengado: number;
  deducido: number;
  neto: number;
  novedades: number;
  /** Último contrato en la prenómina; el de la línea en la nómina asentada. */
  contratoId: number;
  tipoContrato: string;
}

/** Filtros de Prenómina (Prenomina_view.php): periodo, origen y a quién incluye. "" o null = todos. */
export interface IFiltroPrenomina {
  origen: "prenomina" | "asentada";
  anio: number;
  mes: number;
  quincena: 1 | 2;
  empleadoId: number | null;
  unidad: string;
  area: string;
  cargo: string;
  frecuencia: string;
}

/** Personas que una generación o un asiento dejó por fuera, con su motivo. */
export interface IExcluidoPrenomina {
  nombre: string;
  motivo: string;
}

export interface IResultadoPrenomina {
  filas: IPrenominaFila[];
  procesados: number;
  excluidos: IExcluidoPrenomina[];
}

export interface IDetalleNomina {
  concepto: string;
  tipo: "Devengo" | "Deducción";
  horas: number;
  cantidad: number;
  porcentaje: number;
  salarioAplica: number;
  devengado: number;
  deducido: number;
  idNovedad: number | null;
  cuota: string;
  base: number;
  centroCosto: string;
}

export interface ILiquidacionItem {
  /** Distingue dos líneas del mismo concepto. */
  id?: string;
  concepto: string;
  dias: number;
  base: number;
  valor: number;
}
export interface ILiquidacion {
  contratoId: number;
  empleadoId: number;
  nombre: string;
  cedula: string;
  cargo: string;
  tipoContrato: string;
  fechaIngreso: string;
  fechaRetiro: string;
  motivoRetiro: string;
  diasLaborados: number;
  salario: number;
  secciones: { titulo: string; items: ILiquidacionItem[] }[];
  deducciones: ILiquidacionItem[];
  total: number;
  estado: "Simulada" | "Generada" | "Asentada";
  /** Solo con Perseo: decisión de la indemnización (Contratos.Indemnizacion); null si falta tomarla. */
  indemnizacion?: "S" | "N" | null;
  /** Valor de la novedad 81. */
  valorIndemnizacion?: number | null;
  /** false: la novedad 81 existe pero falta volver a generar para que entre a la liquidación. */
  indemnizacionIncluida?: boolean;
}

export interface IIndemnizacionForm {
  incluye: boolean;
  valor: number;
  observacion: string;
}

export interface ISimulacionForm {
  empleadoId: number;
  fechaRetiro: string;
  justaCausa: boolean;
  indemnizacion: boolean;
  salarioVariable: number;
}
export interface ISimulacion {
  cesantias: number;
  intereses: number;
  prima: number;
  vacaciones: number;
  indemnizacion: number;
  total: number;
  dias: number;
}

/** Crédito de estudio (CreditoEstudio del PHP). Modalidad S salario, P prima, M mixto; cuota F fija o V variable. */
export type ModalidadCredito = "S" | "P" | "M";
export type TipoCuotaCredito = "F" | "V";
/** Beneficiario: H hijo, C cónyuge, F funcionario. */
export type BeneficiarioCredito = "H" | "C" | "F";

export interface ITipoCreditoEstudio {
  codigo: string;
  descripcion: string;
}

export interface ICreditoActivo {
  creditoId: number;
  tipo: string;
  beneficiario: string;
  modalidad: string;
  cuotasSalario: number | null;
  saldo: number;
  cuotasPrima: number | null;
  fechaSolicitud: string;
  tipoCuota: string;
  prima1: number;
  prima2: number;
  descontadoNomina: number;
  abonosTesoreria: number;
  cuotasSalarioPagadas: number;
  ultimoPago: string;
  cancelable: boolean;
}

/** Estado del empleado para créditos (getDatosEmpleado): contrato, capacidad de pago y créditos vigentes. */
export interface IEstadoCreditoEmpleado {
  empleadoId: number;
  cedula: string;
  nombre: string;
  tipoContrato: string;
  jornada: string;
  inicioContrato: string;
  finContrato: string;
  salario: number;
  capacidadPago: number;
  salarioMinimo: number;
  frecuenciaPago: number;
  ultimaNomina: string;
  proximaNomina: string;
  creditos: ICreditoActivo[];
}

export interface ICuotaManual {
  clase: "Salario" | "Prima";
  fecha: string;
  valor: number;
}

export interface IParametrosPlanCredito {
  modalidad: ModalidadCredito;
  valor: number;
  cuotasSalario: number;
  cuotasPrima: number;
  prima1: number;
  prima2: number;
  tipoCuota: TipoCuotaCredito;
  cuotasManuales: ICuotaManual[];
}

export interface ICuotaPlan {
  numero: number;
  clase: string;
  fecha: string;
  valor: number;
  interes: number;
  saldo: number;
}

export interface IPlanCredito {
  ultimaNomina: string;
  proximaNomina: string;
  valor: number;
  abonoCapital: number;
  abonoInteres: number;
  cuotas: ICuotaPlan[];
}

export interface INuevoCreditoEstudio {
  empleadoId: number;
  tipo: string;
  beneficiario: BeneficiarioCredito;
  fechaSolicitud: string;
  plan: IParametrosPlanCredito;
}

export interface IAbonoCredito {
  valor: number;
  fecha: string;
  observacion: string;
  comprobante: number | null;
  modalidad: ModalidadCredito;
  cuotasSalario: number;
  tipoCuota: TipoCuotaCredito;
  cuotasManuales: ICuotaManual[];
}

export interface IResultadoCredito {
  creditoId: number;
  plan: IPlanCredito | null;
  novedades: number;
  mensaje: string;
}

export interface IDetalleCreditoEstudio {
  creditoId: number;
  empleadoId: number;
  tipo: string;
  beneficiario: string;
  modalidad: string;
  valor: number;
  cuotasSalario: number | null;
  cuotasPrima: number | null;
  fechaSolicitud: string;
  estado: string;
  cuotas: { novedadId: number; concepto: number | null; aplicaEn: string; fecha: string; valor: number; saldo: number; estado: string }[];
  abonos: { fecha: string; valor: number; interes: number; total: number }[];
  saldoPendiente: number;
}

export interface IIncapacidad {
  id: number;
  empleadoId: number;
  cedula: string;
  nombre: string;
  tipo: "Enfermedad general" | "Laboral" | "Licencia de maternidad" | "Licencia de paternidad";
  clase: "Nueva" | "Prórroga";
  fechaInicial: string;
  fechaFinal: string;
  dias: number;
  diagnostico: string;
  entidad: string;
  valor: number;
  valorNomina: number;
  pagado: number;
  saldo: number;
  estado: "Radicada" | "Por radicar" | "Pagada" | "Negada";
}

/** Retroactivo (Retroactivo_controller del PHP): ajuste de salario y novedades por la diferencia pagada. */
export type BaseSalarioRetro = "SF" | "SH" | "SHE";
export type CondicionRetro = "<" | ">" | "=" | "between";
/** % porcentaje, VL aumento fijo, VA nuevo salario (NS en el PHP). */
export type TipoAumentoRetro = "%" | "VL" | "VA";

export interface IConceptoRetro {
  conceptoId: number;
  codigo: number | null;
  nombre: string;
}

export interface IEquivalenciaRetro {
  conceptoId: number;
  concepto: string;
  equivalenteId: number;
  equivalente: string;
}

export interface ISolicitudRetro {
  unidades: number[];
  empleados: number[];
  accion: "I" | "E";
  basesSalario: BaseSalarioRetro[];
  condicion: CondicionRetro;
  base1: number;
  base2: number | null;
  tipoAumento: TipoAumentoRetro;
  valorAumento: number;
  mesDesde: number;
  mesHasta: number;
  periodoDesde: 1 | 2;
  fechaCambio: string;
  cambioAnio: boolean;
}

export interface IConceptoEmpleadoRetro {
  conceptoId: number;
  codigo: number | null;
  nombre: string;
  pagado: number;
  ajuste: number;
  horas: number;
  equivalenteId: number | null;
}

export interface IEmpleadoRetro {
  empleadoId: number;
  cedula: string;
  nombre: string;
  baseSalario: string;
  baseActual: number;
  salarioNuevo: number;
  factor: number;
  total: number;
  conceptos: IConceptoEmpleadoRetro[];
}

export interface IResumenConceptoRetro {
  conceptoId: number;
  nombre: string;
  ajuste: number;
  equivalenteId: number | null;
  equivalente: string | null;
}

export interface ISimulacionRetro {
  empleados: number;
  lineas: IEmpleadoRetro[];
  resumen: IResumenConceptoRetro[];
  equivalenciasCompletas: boolean;
  omitidos: number[];
}

export interface IResultadoRetro {
  mensaje: string;
  cambiosSalario: { empleadoId: number; salarioAnterior: number; salarioNuevo: number; horaAnterior: number; horaNueva: number }[];
  novedades: { empleadoId: number; novedadId: number; conceptoId: number; fecha: string; valor: number }[];
}
