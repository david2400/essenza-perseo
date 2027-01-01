/** @format */

/**
 * Registro genérico de un catálogo administrable. El PHP no elimina catálogos: los inactiva
 * (estado A/I). Cuando perseo_java exponga cada catálogo, el repositorio traduce sus DTO a esta forma.
 */
export type Registro = Record<string, string | number | boolean | null | undefined>;

export const TIPOS_REGISTRO = [
  "unidades", "areas", "cargos", "tipos-contrato", "jornadas", "servicios",
  "eps", "afp", "cesantias", "cajas", "arl", "tarifas-arl",
  "frecuencias", "motivos-retiro", "tipos-periodo",
  "estado-civil", "pertenencia-etnica", "parentescos", "tipos-estudio", "habitos", "antecedentes", "calificador", "opciones-calificador", "profesiones", "bancos", "documentos",
  "ciudades", "centros-trabajo", "centros", "subcentros",
  "conceptos",
  "tipos-dotacion", "dotaciones", "articulos", "tipos-articulo", "proveedores",
  "puc", "acumuladores", "equivalencias", "distribucion", "centros-usuario",
] as const;
export type TipoRegistro = (typeof TIPOS_REGISTRO)[number];
