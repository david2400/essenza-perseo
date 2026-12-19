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

export interface INovedadForm {
  empleadoId: number;
  conceptoId: string;
  fechaInicial: string;
  fechaFinal?: string | null;
  cantidad?: number;
  valor?: number;
  documento?: string;
  observacion?: string;
  /** Datos específicos de incapacidad, embargo o vacaciones. */
  detalle?: Record<string, string | number | boolean>;
}

export interface IPlanoDdnFila {
  fila: number;
  cedula: string;
  nombre: string;
  concepto: string;
  valor: number;
  cuotas: number;
  resultado: string;
}

export interface IPrenominaFila {
  empleadoId: number;
  cedula: string;
  nombre: string;
  cargo: string;
  area: string;
  salario: number;
  dias: number;
  horasExtras: number;
  devengado: number;
  deducido: number;
  neto: number;
  novedades: number;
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

export interface ICuotaCredito {
  nro: number;
  tipo: "Cuota" | "Abono";
  fecha: string;
  cuota: number;
  interes: number;
  total: number;
  saldo: number;
  estado: "Pagada" | "Pendiente";
}
export interface ICreditoEstudio {
  id: number;
  empleadoId: number;
  cedula: string;
  nombre: string;
  programa: string;
  valor: number;
  tasa: number;
  plazo: number;
  fechaInicio: string;
  frecuencia: "Quincenal" | "Mensual";
  saldo: number;
  estado: "Vigente" | "Pagado";
  cuotas: ICuotaCredito[];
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

export interface IRetroactivoFila {
  empleadoId: number;
  cedula: string;
  nombre: string;
  cargo: string;
  salarioAnterior: number;
  salarioNuevo: number;
  meses: number;
  retroactivo: number;
}
export interface IRetroactivoForm {
  tipo: "porcentaje" | "valor";
  valor: number;
  desde: string;
  unidad?: string;
  tipoContrato?: string;
}
