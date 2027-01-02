/** Valor de ley o de prestaciones de la empresa. Rige desde el primer día de un mes y hasta el fin de ese año. */
export interface IValorLey {
  clave: string;
  grupo: string;
  nombre: string;
  /** Los porcentajes se muestran siempre de 0 a 100, aunque perseo_java guarde algunos como fracción. */
  unidad: "$" | "%" | "días" | "hora" | "redondeo";
  minimo: string;
  maximo: string;
  opciones: string[];
  /** Sin él no se puede calcular la nómina. */
  requerido: boolean;
  valor: string | null;
  desde: string | null;
  /** Último valor del año anterior; solo sirve de referencia. */
  anterior: string | null;
  /** Cambio ya guardado que empieza después del mes consultado. */
  siguiente: { valor: string; desde: string } | null;
}

/** Tramo del fondo de solidaridad pensional, en salarios mínimos. */
export interface ITramoSolidaridad {
  desde: string;
  hasta: string;
  porcentaje: string;
}

export interface ITablaSolidaridad {
  vigencia: string;
  tramos: ITramoSolidaridad[];
}

export interface IValoresLey {
  /** Mes consultado (yyyy-mm). */
  mes: string;
  /** Primer mes sin nómina asentada (yyyy-mm); null si no hay ninguna. */
  primerMesAbierto: string | null;
  valores: IValorLey[];
  solidaridad: ITablaSolidaridad | null;
  siguienteSolidaridad: ITablaSolidaridad | null;
}

export interface IFestivo {
  fecha: string;
  nombre: string;
}
