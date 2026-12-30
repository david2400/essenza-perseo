import type { IOpcion } from "./types";

/**
 * Estado civil y tipo de documento. Las listas salen de parametros; estas se usan solo si el catálogo está vacío o no
 * responde, y para dar nombre a un código guardado que no esté en él. Los códigos son los que guarda Perseo.
 */
const opciones = (m: Record<string, string>): IOpcion[] => Object.entries(m).map(([valor, texto]) => ({ valor, texto, activo: true }));
/** Códigos de EstadoCivil del PHP (HojaVidaAspirante_view). */
export const ESTADOS_CIVILES = opciones({ S: "Soltero(a)", C: "Casado(a)", U: "Unión libre", D: "Divorciado(a)", V: "Viudo(a)" });
/** Los únicos tipos que admite Perseo (DocumentType). */
export const TIPOS_DOCUMENTO = opciones({
  CC: "Cédula de ciudadanía", CE: "Cédula de extranjería", PPT: "Permiso por protección temporal", PEP: "Permiso especial de permanencia",
  PASAPORTE: "Pasaporte", TI: "Tarjeta de identidad", RC: "Registro civil", NIT: "NIT",
});
/** Tipos de documento de Perseo -> type_id de access_control (AccessControlPersonRegistryAdapter). */
export const TIPO_DOC_AC: Record<string, string> = { CC: "CC", CE: "CE", TI: "TI", RC: "RC", NIT: "NI", PEP: "PE", PASAPORTE: "PA", PPT: "PT" };

/** Código de Perseo de un tipo de documento de parametros, escrito como en Perseo (PPT) o como en access_control (PT). */
export const tipoDocumentoPerseo = (codigo: string) => (codigo in TIPO_DOC_AC ? codigo : Object.entries(TIPO_DOC_AC).find(([, ac]) => ac === codigo)?.[0]);
/** Documento de extranjero: pide fecha de vencimiento (origen 'E' en TipoDocumentoNE del PHP). */
export const esExtranjero = (tipo: string) => ["CE", "PPT", "PEP", "PASAPORTE"].includes(tipo);
/** Regla del PHP: casado (C) o unión libre (U) exige la ocupación de la pareja. Va por código: el nombre se puede editar. */
export const exigePareja = (estadoCivil: string) => estadoCivil === "C" || estadoCivil === "U";
/** Los datos de ejemplo guardan el nombre en lugar del código. */
export const codigoEstadoCivil = (v: string) => ESTADOS_CIVILES.find((o) => o.texto === v)?.valor ?? v;

/** Opciones activas más la que ya está guardada, aunque esté inactiva o no figure en el catálogo. */
export function conGuardada(lista: IOpcion[], base: IOpcion[], actual: string): IOpcion[] {
  const activas = lista.filter((o) => o.activo || o.valor === actual);
  if (!actual || activas.some((o) => o.valor === actual)) return activas;
  return [...activas, base.find((o) => o.valor === actual) ?? { valor: actual, texto: actual, activo: false }];
}

/** El correo es opcional; si se escribe debe tener forma de correo, como en el PHP (Empleados.js). */
export const correoValido = (correo: string) => !correo.trim() || /^[^\s@]+@[^\s@]+$/.test(correo.trim());
