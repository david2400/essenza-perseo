export type CatalogoLista = "UNIT" | "JOB_POSITION" | "CONTRACT_TYPE" | "WORK_SCHEDULE" | "CONCEPT" | "CONCEPT_GROUP" | "BANK" | "EMPLOYEE";

/** Sección de las listas que usan los procesos (vales, dotación, viáticos); las demás secciones son archivos o reportes. */
export const SECCION_PROCESOS = "Procesos";

/** Lista de elementos de un catálogo con una regla propia en la empresa. */
export interface IListaEmpresa {
  clave: string;
  catalogo: CatalogoLista;
  /** Archivo o reporte al que pertenece; null si no es de ninguno. */
  seccion: string | null;
  nombre: string;
  descripcion: string;
  /** Cuántos elementos admite; 0 si no tiene límite. */
  maximo: number;
  /** La empresa ya decidió qué va en la lista, aunque la haya dejado vacía. */
  revisada: boolean;
  ids: number[];
}

export interface IOpcionLista {
  id: number;
  nombre: string;
  activa: boolean;
}

export interface IListasEmpresa {
  listas: IListaEmpresa[];
  opciones: Record<CatalogoLista, IOpcionLista[]>;
}
