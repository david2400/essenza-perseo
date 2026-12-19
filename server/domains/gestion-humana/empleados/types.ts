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
}

export type EstadoEmpleado = IEmpleado["estado"];
export type TipoEmpleado = IEmpleado["tipoEmpleado"];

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

/** Hoja de vida completa (lectura BFF de varias tablas del PHP). */
export interface IHojaVida {
  empleado: IEmpleado;
  personasACargo: IPersonaACargo[];
  estudios: IEstudio[];
  profesiones: string[];
  habitos: IHabito[];
  antecedentes: IAntecedente[];
  tallas: ITalla[];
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
