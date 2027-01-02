/** Parte de la configuración de la empresa y lo que le falta. */
export interface ISeccionInicial {
  clave: string;
  nombre: string;
  /** Sin ella no se calcula la nómina o no se maneja un periodo. */
  obligatoria: boolean;
  faltan: string[];
}

export interface IEstadoInicial {
  fecha: string;
  lista: boolean;
  secciones: ISeccionInicial[];
}

export interface IEmpresaOrigen {
  id: number;
  nombre: string;
}

export interface ICopiaInicial {
  copiado: { nombre: string; cantidad: number }[];
  estado: IEstadoInicial;
}
