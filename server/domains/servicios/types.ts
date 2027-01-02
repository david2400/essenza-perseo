/** @format */

/** Bienestar y servicios: viáticos, pagos por tesorería, vale menú y puntos de venta (PHP `hvempleado`). */

/** Departamento o municipio (Maestra.dbo.Departamentos / Municipios: códigos DANE). */
export interface IUbicacion {
  id: number;
  nombre: string;
}

export interface ITarifaRutaViatico {
  departamento: string;
  ciudad: string;
  valor: number;
}

/** Tarifas de viáticos por jerarquía del cargo (ParametrosViaticos del PHP). */
export interface IParametroViatico {
  id: number | null;
  jerarquia: number;
  alojamiento: number;
  representacion: number;
  transporteTerminal: number;
  transporteAereo: number;
  recorridoPromedio: number;
  desayuno: number;
  almuerzo: number;
  cena: number;
  tarifasRuta: ITarifaRutaViatico[];
}

/** Jerarquía del funcionario, sus jefes de VoBo y las tarifas que le aplican. */
export interface IJerarquiaViatico {
  empleadoId: number;
  jerarquia: number;
  etiqueta: string;
  jefeAreaId: number | null;
  jefeArea: string;
  jefeUnidadId: number | null;
  jefeUnidad: string;
  parametros: IParametroViatico | null;
}

export type TipoGastoViatico = "aereo" | "intermunicipal" | "municipal" | "recorrido" | "alojamiento" | "otros";
export type NecesidadViatico = TipoGastoViatico | "alimentacion";

export interface IDetalleViatico {
  tipo: TipoGastoViatico;
  origenDepartamento: number | null;
  origenCiudad: number | null;
  destinoDepartamento: number | null;
  destinoCiudad: number | null;
  origen: string;
  destino: string;
  dias: number | null;
  noches: number | null;
  valor: number;
}

/** Datos que digita el solicitante (SolicitudViaticos_controller.guardar). */
export interface ISolicitudViaticoForm {
  empleadoId: number;
  motivo: string;
  observaciones: string;
  fechaSalida: string;
  horaSalida: string;
  fechaRegreso: string;
  horaRegreso: string;
  destinoDepartamento: number | null;
  destinoCiudad: number | null;
  necesidades: NecesidadViatico[];
  desayunos: number;
  almuerzos: number;
  cenas: number;
  /** c-a casa → aeropuerto; c-t casa → terminal. */
  transporte1: "c-a" | "c-t" | null;
  /** a-c aeropuerto → casa; t-c terminal → casa. */
  transporte2: "a-c" | "t-c" | null;
  detalles: IDetalleViatico[];
}

/** VoBo dado (usuario y fecha) o null si falta. */
export interface IVoBosViatico {
  jefeArea: string | null;
  jefeUnidad: string | null;
  nomina: string | null;
}

export interface ISolicitudViatico extends ISolicitudViaticoForm {
  id: number;
  cedula: string;
  nombre: string;
  jerarquia: number;
  jefeAreaId: number | null;
  jefeUnidadId: number | null;
  valorTransporte1: number;
  valorTransporte2: number;
  valorDesayunos: number;
  valorAlmuerzos: number;
  valorCenas: number;
  imprevistos: number;
  valorImprevistos: number;
  totalNomina: number;
  total: number;
  /** P pendiente, A aprobada por nómina. */
  estado: string;
  vobos: IVoBosViatico;
  creadoPor: string;
}

/** Fila del listado (listarRegistros): totales por tipo de gasto. */
export interface IResumenViatico {
  id: number;
  empleadoId: number;
  cedula: string;
  nombre: string;
  destinoDepartamento: number | null;
  destinoCiudad: number | null;
  fechaSalida: string;
  fechaRegreso: string;
  aereo: number;
  intermunicipal: number;
  municipal: number;
  recorrido: number;
  alojamiento: number;
  otros: number;
  transporteLocal: number;
  alimentacion: number;
  imprevistos: number;
  total: number;
  totalNomina: number;
  estado: string;
  vobos: IVoBosViatico;
  jefeAreaId: number | null;
  jefeUnidadId: number | null;
}

export type TipoVoBoViatico = "A" | "U" | "N";

/** Pago por tesorería de un periodo o liquidación (`PagosTesoreria`). */
export interface IPagoTesoreria {
  id: number;
  empleadoId: number;
  cedula: string;
  nombre: string;
  anio: number;
  mes: number;
  periodo: string;
  liquidacion: "Nómina" | "Prima" | "Vacaciones" | "Liquidación definitiva";
  valorTesoreria: number;
  valorAjuste: number;
  observacion: string;
  estado: "A" | "I";
  usrCrea: string;
  fecCrea: string;
}
export type IPagoTesoreriaForm = Pick<IPagoTesoreria, "empleadoId" | "anio" | "mes" | "periodo" | "liquidacion" | "valorTesoreria" | "valorAjuste" | "observacion"> & { id?: number };

/** Funcionario autorizado para vale menú del restaurante (`Valemenu`). */
/** Vale de menú (Vale_menu_autorizacion): A autorizado, E entregado, I anulado. */
export interface IValeMenu {
  id: number;
  empleadoId: number;
  cedula: string;
  centro: string;
  subcentro: string;
  valor: number;
  observacion: string;
  estado: "A" | "E" | "I";
  fecha: string;
  entregadoPor: string;
  entregadoEn: string;
  novedadId: number | null;
  causado: boolean;
  tipoEmpleado: string;
  creadoPor: string;
}

/** Valor del menú según salarios mínimos devengados (≤ 2 SMLV: menú 1; si no, menú 2). */
export interface ICategoriaMenu {
  valor: number;
  salariosMinimos: number;
  salario: number;
  valorAlmuerzo: number;
}

export interface IEmpleadoMenu {
  id: number;
  cedula: string;
  nombre: string;
}

export interface ICentroMenu {
  codigo: string;
  nombre: string;
  subcentros: { codigo: string; nombre: string }[];
}

/** Cuenta contable por centro para causar los vales (ParamCtaContablesCausacion). */
export interface IParametroContableMenu {
  id: number | null;
  cuenta: string;
  contrapartida: string;
  centro: string;
  subcentro: string;
  descripcion: string;
  activo: boolean;
}

/** Filtro de NovedadesMenu. `estados` vacío = detalle por vale; con estados = agrupado por empleado. */
export interface IFiltroNovedadesMenu {
  centros: string[];
  subcentros: string[];
  estados: ("A" | "E" | "I")[];
  desde: string;
  hasta: string;
}
export interface IFilaNovedadMenu {
  cantidad: number | null;
  empleadoId: number;
  cedula: string;
  nombre: string;
  cargo: string;
  centro: string;
  subcentro: string;
  fecha: string | null;
  valor: number;
  estado: string;
  observacion: string;
  causado: boolean;
  tipoEmpleado: string;
}
export interface IConsultaNovedadesMenu {
  agrupado: boolean;
  /** Solo con estado E y todos los vales causados (regla del PHP) y con filas. */
  puedeGrabar: boolean;
  filas: IFilaNovedadMenu[];
}
export interface IResultadoNovedadesMenu {
  novedades: { empleadoId: number; cedula: string; novedadId: number; valor: number; cuota: number; cuotas: number }[];
  valesMarcados: number;
  externos: number;
  encabezadoId: number | null;
  debito: number;
  credito: number;
  sinEquivalencia: number;
  resultadoSiesa: string;
}

export interface IResultadoCausacionMenu {
  encabezadoId: number | null;
  vales: number;
  debito: number;
  credito: number;
  sinEquivalencia: number;
  resultadoSiesa: string;
}

export interface IReporteEntregasMenu {
  fecha: string;
  categoria: string;
  centro: string;
  subcentro: string;
  valor: number;
  cantidad: number;
}

export interface IReporteExternosMenu {
  cedula: string;
  cantidad: number;
  total: number;
  centro: string;
  subcentro: string;
}

/** Punto de venta (antes "Droguerías") con su caja y conexión. */
export interface IPuntoVenta {
  id: number;
  nombre: string;
  caja: string;
  ip: string;
  usuario: string;
  estado: "A" | "I";
  ultimoPing: string | null;
  /** Último ping hace menos de 30 minutos. */
  enLinea: boolean;
  ultimoCredito: string | null;
  cntCreditos: number;
  vlrCreditos: number;
}
export type IPuntoVentaForm = Pick<IPuntoVenta, "nombre" | "caja" | "ip" | "usuario"> & { id?: number; variableClave?: string };

/** Crédito de un punto de venta pendiente de registrar como novedad de nómina. */
export interface ICreditoPuntoVenta {
  id: number;
  puntoVenta: string;
  nroCredito: string;
  nroFactura: string;
  cedula: string;
  nombre: string;
  fecha: string;
  valor: number;
  estado: "Pendiente" | "Registrado" | "Rechazado";
}
