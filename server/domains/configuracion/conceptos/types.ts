import type { Opcion } from "@/components/perseo/ui";

/** Regla de un concepto que cada empresa puede cambiar (payroll_company_concept_rule). */
export interface ICampoConcepto {
  clave: string;
  grupo: string;
  nombre: string;
  descripcion: string;
  tipo: "FLAG" | "OPTION" | "NUMBER" | "GROUP" | "TEXT";
  maximo: number | null;
  opciones: Opcion[];
}

/** Papel que un concepto cumple en el cálculo de la nómina (payroll_concept_role). */
export interface IPapelConcepto {
  clave: string;
  nombre: string;
  /** Admite varios conceptos. */
  multiple: boolean;
  /** La nómina no se puede calcular si queda vacío. */
  obligatorio: boolean;
  conceptos: number[];
}

export interface IPapelesConceptos {
  campos: ICampoConcepto[];
  papeles: IPapelConcepto[];
  /** Claves de los papeles obligatorios sin concepto. */
  faltan: string[];
}

export interface IAjustesConcepto {
  id: number;
  codigo: string;
  nombre: string;
  /** Nombre común a todas las empresas; null si el concepto es propio de la empresa. */
  nombreComun: string | null;
  /** false si la empresa no ha guardado reglas de este concepto. */
  configurado: boolean;
  reglas: Record<string, string | null>;
  /** Claves de los papeles que cumple. */
  papeles: string[];
}
