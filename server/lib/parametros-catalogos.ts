import "server-only";

/** Catálogo de parentescos de parametros. La etiqueta invalida la lectura en caché cuando se edita en Tablas básicas. */
export const RUTA_PARENTESCOS = "/api/parametros/citizen/kinships";
export const ETIQUETA_PARENTESCOS = "parametros:kinships";
export const RUTA_ESTADOS_CIVILES = "/api/parametros/citizen/civil-statuses";
export const ETIQUETA_ESTADOS_CIVILES = "parametros:civil-statuses";
export const RUTA_DOCUMENTOS = "/api/parametros/citizen/document-types";
export const ETIQUETA_DOCUMENTOS = "parametros:document-types";
export const RUTA_ETNIAS = "/api/parametros/citizen/ethnic-groups";
export const ETIQUETA_ETNIAS = "parametros:ethnic-groups";
/** Tabla base CUOC, con las inactivas: un empleado puede conservar una que se desactivó. */
export const RUTA_PROFESIONES = "/api/parametros/occupation/cuoc/professions?active_only=false";
