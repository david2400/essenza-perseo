/** @format */

/**
 * Parámetros de retención por año (ParamentrosRetencion del PHP). Los `...Pct` son fracciones
 * (0.10 = 10 %), como los guarda el PHP (".10"). `maxDescuentoUvt` es de solo lectura: el
 * formulario del PHP no lo edita.
 */
export interface IParametrosRetencion {
  anio: number;
  uvt: number;
  limiteViviendaUvt: number;
  limiteDependienteUvt: number;
  limiteDependientePct: number;
  limiteSaludUvt: number;
  limiteAfcPct: number;
  limiteAfcUvt: number;
  limiteRentaTrabajoUvt: number;
  rentaTrabajoPct: number;
  maxDescuentoPct: number;
  maxDescuentoUvt: number | null;
}
/** Rango de la tarifa (RangosRetencion): (ingreso UVT − desde) × tarifa + UVT adicionales. Tarifa en fracción. */
export interface IRangoRetencion {
  id: number;
  anio: number;
  desde: number;
  hasta: number;
  tarifa: number;
  uvtAdicionales: number;
}
export type INuevoRango = Omit<IRangoRetencion, "id" | "anio">;
export interface IDeduccionFuncionario {
  empleadoId: number;
  cedula: string;
  nombre: string;
  interesesVivienda: number;
  medicinaPrepagada: number;
  dependientes: number;
  aportesVoluntarios: number;
  porcentajeFijo: number;
  vobo: "Pendiente" | "Aprobado" | "Rechazado";
}
export type IDeduccionForm = Pick<IDeduccionFuncionario, "empleadoId" | "interesesVivienda" | "medicinaPrepagada" | "dependientes" | "aportesVoluntarios">;

/** Perfil de retención del empleado (RetencionEmpleado, getRetencion del PHP). */
export interface IPerfilRetencion {
  id: number;
  procedimiento: 1 | 2;
  anio: number;
  periodo: 1 | 2;
  vivienda: number;
  /** El PHP guarda 10 cuando se marca dependientes. */
  dependientes: boolean;
  salud: number;
  desde: string | null;
  hasta: string | null;
  ingresos: number;
  noConstitutivos: number;
  gravadoUvt: number;
  deduccion: number;
  exenta: number;
  exentaTrabajo: number;
  porcentajeFijo: number;
}

export interface IGuardarPerfilRetencion {
  empleadoId: number;
  procedimiento: 1 | 2;
  /** Semestre elegido para el procedimiento 2. */
  periodo: 1 | 2 | null;
  vivienda: number;
  dependientes: boolean;
  salud: number;
}

export interface IEmpleadoRetencion {
  id: number;
  cedula: string;
  nombre: string;
}
