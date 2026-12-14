/** @format */

/** Bienestar y servicios: viáticos, pagos por tesorería, vale menú y puntos de venta (PHP `hvempleado`). */

export type TipoFuncionarioViatico = "Directivo" | "Profesional" | "Técnico / operativo";

/** Tarifas de viáticos por tipo de funcionario y ciudad (`ParametrosViaticos`). */
export interface IParametroViatico {
  id: number;
  tipoFuncionario: TipoFuncionarioViatico;
  ciudad: string;
  desayuno: number;
  almuerzo: number;
  cena: number;
  alojamiento: number;
  trAeropuerto: number;
  trTerminal: number;
  recorrido: number;
  representacion: number;
  estado: "A" | "I";
}

export type TransporteViatico = "Aéreo" | "Intermunicipal" | "Municipal";
export type EstadoViatico = "Pendiente" | "Confirmada" | "Rechazada";

export interface IConceptosViatico {
  desayuno: number;
  almuerzo: number;
  cena: number;
  alojamiento: number;
  casaAeropuerto: number;
  aeropuertoCasa: number;
  casaTerminal: number;
  terminalCasa: number;
  transporteLocal: number;
  imprevistos: number;
  otros: number;
}

/** Solicitud de viáticos (`SolicitudViaticos` / `AutorizacionViaticos`). */
export interface ISolicitudViatico {
  id: number;
  empleadoId: number;
  cedula: string;
  nombre: string;
  cargo: string;
  tipoFuncionario: TipoFuncionarioViatico;
  origen: string;
  destino: string;
  destinoFinal: string;
  transporte: TransporteViatico;
  aerolinea: string;
  fecSalida: string;
  fecIngreso: string;
  motivo: string;
  observaciones: string;
  jefe1: string;
  jefe2: string;
  conceptos: IConceptosViatico;
  total: number;
  estado: EstadoViatico;
  fechaSolicitud: string;
  aprobo: string | null;
  fechaAutorizacion: string | null;
}

export type ISolicitudViaticoForm = Omit<ISolicitudViatico, "id" | "nombre" | "cedula" | "cargo" | "total" | "estado" | "fechaSolicitud" | "aprobo" | "fechaAutorizacion">;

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
export interface IAutorizadoMenu {
  id: number;
  empleadoId: number;
  cedula: string;
  nombre: string;
  centro: string;
  subcentro: string;
  vlrEmpleado: number;
}
export interface IEntregaMenu {
  id: number;
  cedula: string;
  nombre: string;
  centro: string;
  fecEntrega: string;
  usrEntrega: string;
  vlrEmpleado: number;
  estado: "Entregado" | "Novedad grabada";
}
export interface IValeMenu {
  /** Días (AAAA-MM-DD) habilitados para el menú en el mes. */
  diasHabilitados: string[];
  autorizados: IAutorizadoMenu[];
  entregas: IEntregaMenu[];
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
export type IPuntoVentaForm = Pick<IPuntoVenta, "nombre" | "caja" | "ip" | "usuario"> & { id?: number; clave?: string };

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
