/** @format */

/**
 * Empleado (hoja de vida). Espejo de `Nomina2.dbo.Empleados` del PHP; en perseo_java el vínculo
 * laboral es `EmployeeLink` y los datos personales viven en access_control (externalPersonRef).
 */
export interface IEmpleado {
  id: number;
  cedula: string;
  tipoDocumento: "CC" | "CE" | "PPT";
  nombres: string;
  apellidos: string;
  nombre: string;
  sexo: "F" | "M";
  fechaNacimiento: string;
  ciudad: string;
  correo: string;
  celular: string;
  unidad: string;
  area: string;
  cargo: string;
  centro: string;
  subcentro: string;
  tipoContrato: string;
  jornada: string;
  fechaIngreso: string;
  fechaFinContrato: string | null;
  salario: number;
  estado: "Activo" | "Retirado" | "Inactivo";
  eps: string;
  afp: string;
  cesantias: string;
  arl: string;
  riesgoArl: number;
  caja: string;
  banco: string;
  cuenta: string;
  tipoEmpleado: "Planta" | "Externo" | "Aprendiz";
  estadoCivil: string;
  centroTrabajo?: string;
  /**
   * Valores del formulario de la hoja de vida que no se muestran en listas (dirección, vivienda,
   * subtipo PILA, tipo de cuenta…). Solo se llena al consultar un empleado de perseo_java.
   */
  formulario?: Record<string, string>;
  /** Interruptores del formulario; se cargan aparte para que editar no los apague. */
  casillas?: { horaExtra: boolean; recargos: boolean; quinquenio: boolean };
}

export type EstadoEmpleado = IEmpleado["estado"];
export type TipoEmpleado = IEmpleado["tipoEmpleado"];

/** Campos de los formularios de familia. Todo texto; vacío = sin diligenciar. */
export interface IDatosPersona {
  tipoDocumento: string;
  documento: string;
  nombre1: string;
  nombre2: string;
  apellido1: string;
  apellido2: string;
  sexo: string;
  fechaNacimiento: string;
  ocupacion: string;
}
export interface IPersonaACargoForm extends IDatosPersona {
  /** Código del catálogo de parentescos de parametros. */
  parentesco: string;
}
export interface IConyugeForm extends IDatosPersona {
  salario: string;
  empresa: string;
  cargo: string;
  celular: string;
  telefonoEmpresa: string;
}
export interface IEstudioForm {
  tipo: string;
  titulo: string;
  institucion: string;
  tipoPeriodo: string;
  periodos: string;
  /** "S" o "N" como en el PHP; vacío = sin elegir. */
  finalizado: string;
  anio: string;
  /** Códigos DANE. */
  departamento: string;
  ciudad: string;
  soporte: string;
}
/** Profesión CUOC de parametros. `nombre` vacío = el catálogo no la reconoce o no respondió. */
export interface IProfesion {
  codigo: string;
  nombre: string;
}
export interface IOpcion {
  valor: string;
  texto: string;
  activo: boolean;
}
/** Listas de parametros para la identificación y los datos personales (ver ./identidad). */
export interface IListasIdentidad {
  estadosCiviles: IOpcion[];
  tiposDocumento: IOpcion[];
  /** Para los contactos de emergencia; vacío si el catálogo no tiene datos o no responde. */
  parentescos: IOpcion[];
  /** Pertenencia étnica; vacío si el catálogo no tiene datos o no responde. */
  etnias: IOpcion[];
}
/** Listas de los formularios de familia y estudios (incluyen inactivos, para mostrar lo ya guardado). */
export interface IOpcionesHojaVida {
  parentescos: IOpcion[];
  tiposEstudio: IOpcion[];
  tiposPeriodo: IOpcion[];
  tiposDocumento: IOpcion[];
}
/** `aviso`: se guardó, pero hay algo que la persona debe saber. */
export interface IResultadoFamilia {
  aviso?: string;
}

export interface IPersonaACargo {
  id: number;
  identificacion: string;
  nombre: string;
  sexo: string;
  fechaNacimiento: string;
  ocupacion: string;
  parentesco: string;
  dependiente: boolean;
  estado: string;
  /** Solo en las personas a cargo (el cónyuge se edita en su tarjeta). */
  formulario?: IPersonaACargoForm;
}
export interface IEstudio {
  id: number;
  tipo: string;
  titulo: string;
  institucion: string;
  periodos: number;
  finalizado: boolean;
  anio: number | null;
  ciudad: string;
  tipoPeriodo?: string;
  soporte?: string;
  /** Lo reportó el empleado y falta aprobarlo en Actualización de datos. */
  pendiente?: boolean;
  formulario?: IEstudioForm;
}
export interface IHabito {
  id: number;
  tipo: string;
  calificador: string;
  opcion: string;
}
export interface IAntecedente {
  id: number;
  tipo: string;
  descripcion: string;
}
export interface ITalla {
  prenda: string;
  talla: string;
}

export interface IContactoEmergencia {
  nombre: string;
  telefono: string;
  parentesco: string;
}
export interface IConyuge {
  id: number;
  formulario?: IConyugeForm;
  identificacion: string;
  nombre: string;
  fechaNacimiento: string;
  sexo: string;
  ocupacion: string;
  empresa: string;
  cargo: string;
  salario: number | null;
}
/** Datos personales y de pago de la hoja de vida. Vacío = sin registrar; nunca se rellena con valores supuestos. */
export interface IDetalleHojaVida {
  fechaExpedicion: string;
  ciudadExpedicion: string;
  vencimiento: string;
  ciudadNacimiento: string;
  rh: string;
  libretaMilitar: string;
  cabezaFamilia: string;
  ocupacionPareja: string;
  direccion: string;
  barrio: string;
  ciudad: string;
  estrato: string;
  sector: string;
  vivienda: string;
  carro: string;
  moto: string;
  subtipoCotizante: string;
  tipoCuenta: string;
  claseRiesgo: string;
  contactos: IContactoEmergencia[];
  conyuge: IConyuge | null;
}

/** Hoja de vida completa (lectura BFF de varias tablas del PHP). */
export interface IHojaVida {
  empleado: IEmpleado;
  detalle: IDetalleHojaVida;
  personasACargo: IPersonaACargo[];
  estudios: IEstudio[];
  profesiones: IProfesion[];
  habitos: IHabito[];
  antecedentes: IAntecedente[];
  tallas: ITalla[];
}

/** Foto de la persona. `disponible: false` = no se pudo consultar (distinto de no tener foto). */
export interface IFotoEmpleado {
  src: string | null;
  disponible: boolean;
}

/** País de parametros para el lugar de nacimiento y de expedición. */
export interface IPais {
  id: string;
  /** ISO de dos letras ("VE"). */
  iso: string;
  nombre: string;
  /** Colombia: su ciudad se elige por departamento y municipio. */
  nacional: boolean;
}
export interface ICiudadPais {
  id: string;
  nombre: string;
}

/** Datos del formulario de creación/edición (wizard). */
export type IEmpleadoForm = Record<string, string | boolean>;

export interface IFiltroEmpleados {
  estado?: string;
  unidad?: string;
  area?: string;
  centro?: string;
  tipo?: string;
}

/** Empleado tal como lo muestra el buscador de la barra superior. */
export type IEmpleadoEncontrado = Pick<IEmpleado, "id" | "cedula" | "nombre" | "estado">;
