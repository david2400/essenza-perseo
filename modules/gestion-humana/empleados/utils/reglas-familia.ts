import { hoyColombia } from "@/components/perseo/formato";
import type { IConyugeForm, IEstudioForm, IPersonaACargoForm } from "../models/empleado.interface";

/** Campo -> mensaje. Vacío = se puede guardar. Las mismas reglas se revisan en la pantalla y en el servidor. */
export type Errores = Partial<Record<string, string>>;

const OBLIGATORIO = "Campo obligatorio.";
const faltantes = <T extends object>(d: T, campos: (keyof T & string)[]): Errores =>
  Object.fromEntries(campos.filter((c) => !String(d[c] ?? "").trim()).map((c) => [c, OBLIGATORIO]));

export const ANIO_MINIMO = 1960;

/**
 * Estudios_view.php y validarEnviarFormEstudios. `ciudadConservada`: el estudio ya tiene una ciudad que el catálogo
 * no reconoce; se guarda igual si no se elige otra.
 */
export function erroresEstudio(d: IEstudioForm, ciudadConservada = false): Errores {
  const e = faltantes(d, ["tipo", "titulo", "institucion", "tipoPeriodo", "periodos", "finalizado"]);
  if (!d.ciudad && !(ciudadConservada && !d.departamento)) e.ciudad = OBLIGATORIO;
  if (d.periodos && !/^\d{1,4}$/.test(d.periodos.trim())) e.periodos = "Debe ser un número.";
  if (d.finalizado === "S") {
    const maximo = Number(hoyColombia().slice(0, 4));
    if (!d.anio.trim()) e.anio = "Ingrese el año de finalización.";
    else if (!/^\d{4}$/.test(d.anio.trim()) || Number(d.anio) < ANIO_MINIMO || Number(d.anio) > maximo) e.anio = `El año debe ser desde ${ANIO_MINIMO} hasta ${maximo}.`;
  }
  return e;
}

/** PersonasACargo_view.php: el documento es opcional; con documento la persona se registra y se pide también el apellido. */
export function erroresPersonaACargo(d: IPersonaACargoForm): Errores {
  return faltantes(d, ["nombre1", "sexo", "fechaNacimiento", "parentesco", ...(d.documento.trim() ? (["tipoDocumento", "apellido1"] as const) : [])]);
}

/** Conyugues_view.php, más el tipo de documento, el primer apellido y el sexo que exige el registro de la persona. */
export function erroresConyuge(d: IConyugeForm): Errores {
  const e = faltantes(d, ["tipoDocumento", "documento", "nombre1", "nombre2", "apellido1", "apellido2", "sexo"]);
  if (d.salario && !/^\d{1,10}(\.\d{1,2})?$/.test(d.salario.trim())) e.salario = "Debe ser un valor en pesos, sin puntos de miles.";
  return e;
}
