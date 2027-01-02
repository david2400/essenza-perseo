/** Regla de nómina de la empresa (payroll_company_setting). Rige desde el primer día de un mes. */
export interface IReglaEmpresa {
  clave: string;
  /** INTEGRATION: avisos, conexiones y procesos que la empresa puede no usar; las demás son de la nómina y sus archivos. */
  ambito: "PAYROLL" | "OUTPUT" | "INTEGRATION";
  grupo: string;
  nombre: string;
  descripcion: string;
  tipo: "FLAG" | "DECIMAL" | "INTEGER" | "DATE" | "TEXT" | "EMAILS" | "HOST" | "NAME";
  minimo: string | null;
  maximo: string | null;
  /** Regla de sí o no que hace obligatoria a esta; null si siempre lo es. */
  dependeDe: string | null;
  /** null si la empresa no la ha configurado. */
  valor: string | null;
  desde: string | null;
  /** Cambio ya guardado que empieza después del mes consultado. */
  siguiente: { valor: string; desde: string } | null;
}

export interface IReglasEmpresa {
  /** Mes consultado (yyyy-mm). */
  mes: string;
  /** Primer mes sin nómina asentada (yyyy-mm); null si no hay ninguna. */
  primerMesAbierto: string | null;
  /** Claves obligatorias sin valor: mientras haya alguna no se puede calcular la nómina. */
  faltan: string[];
  /** Claves sin valor que solo impiden generar un archivo. */
  faltanSalidas: string[];
  reglas: IReglaEmpresa[];
}
