/**
 * Campos de la hoja de vida del aspirante que se guardan tal como se escriben: nombre en el formulario -> columna de
 * perseo. Los límites son los del formulario del PHP (HojaVidaAspirante_view).
 */
export const TEXTOS = {
  fuenteVacante: "vacancy_source",
  familiarCaja: "company_relative",
  disponibilidad: "schedule_availability",
  barrio: "neighborhood",
  contacto1: "emergency_contact1_name",
  telefonoContacto1: "emergency_contact1_phone",
  contacto2: "emergency_contact2_name",
  telefonoContacto2: "emergency_contact2_phone",
  composicionFamiliar: "family_composition",
  residenciaActual: "current_residence",
  tipoVivienda: "housing_type",
  tipoVehiculo: "vehicle_type",
  medioTransporte: "commute_mode",
  detalleDeporte: "sport_detail",
  pasatiempos: "hobbies",
  tipoMascota: "pet_type",
  expectativas: "expectations",
  observaciones: "observations",
  controlFormato: "data_processing_format_control",
} as const;
export const ENTEROS = { edad: "age", parentesco1: "emergency_contact1_kinship_code", parentesco2: "emergency_contact2_kinship_code" } as const;
/** "Sí", "No" o vacío. Como en el PHP, lo que no se marca se guarda como No. */
export const SI_NO = { manejaOfimatica: "handles_office_tools", proyectaVivienda: "plans_own_housing", vehiculoPropio: "owns_vehicle", mascota: "has_pet" } as const;
/** Casillas de autorización: el PHP guarda 1 o 0. */
export const AUTORIZACIONES = {
  autorizaContacto: "contact_data_authorization",
  autorizaLaboral: "labor_reference_authorization",
  autorizaPersonal: "personal_reference_authorization",
} as const;
/** Datos sensibles: solo viajan si el usuario tiene permiso. */
export const TEXTOS_SALUD = { rh: "blood_type", frecuenciaAlcohol: "alcohol_frequency", antecedentesFamiliares: "family_disease_history" } as const;
export const ENTEROS_SALUD = { cigarrillos: "cigarettes_per_day", etniaCodigo: "ethnic_group_id" } as const;
export const SI_NO_SALUD = { alcohol: "drinks_alcohol" } as const;

export type CampoDetalle = keyof typeof TEXTOS | keyof typeof ENTEROS | keyof typeof SI_NO;
export type CampoSalud = keyof typeof TEXTOS_SALUD | keyof typeof ENTEROS_SALUD | keyof typeof SI_NO_SALUD;
export type CampoAutorizacion = keyof typeof AUTORIZACIONES;
const claves = <T extends object>(o: T) => Object.keys(o) as (keyof T)[];
export const CAMPOS_DETALLE: CampoDetalle[] = [...claves(TEXTOS), ...claves(ENTEROS), ...claves(SI_NO)];
export const CAMPOS_SALUD: CampoSalud[] = [...claves(TEXTOS_SALUD), ...claves(ENTEROS_SALUD), ...claves(SI_NO_SALUD)];
export const CAMPOS_AUTORIZACION: CampoAutorizacion[] = claves(AUTORIZACIONES);
