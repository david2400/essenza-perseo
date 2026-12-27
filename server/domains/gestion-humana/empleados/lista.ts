/** @format */

import type { IEmpleado } from "./types";

/** Campos que usan los buscadores y selectores de funcionario (cédula · nombre). */
export const CAMPOS_BUSQUEDA = ["id", "cedula", "nombre"] as const;

/**
 * Deja en cada empleado solo los campos que la pantalla pinta, antes de pasarlos a un
 * componente de cliente. Todo lo que recibe un Client Component viaja serializado en la
 * respuesta: sin recortar, 20 pantallas enviaban la ficha completa de cada funcionario
 * (salario, cuenta bancaria, afiliaciones…) aunque solo mostraran cédula y nombre.
 */
export function recortarEmpleados<T extends object, K extends keyof T>(lista: T[], campos: readonly K[]): Pick<T, K>[] {
  return lista.map((e) => {
    const r = {} as Pick<T, K>;
    for (const c of campos) r[c] = e[c];
    return r;
  });
}

/** Campos del selector de funcionario de nómina (cargo, contrato, ingreso, salario y estado). */
export const CAMPOS_SELECTOR = ["id", "cedula", "nombre", "cargo", "tipoContrato", "fechaIngreso", "salario", "estado"] as const;
export type CampoSelector = (typeof CAMPOS_SELECTOR)[number];

/** Novedades: selector + EPS y ARL (el formulario las muestra al registrar incapacidades). */
export const CAMPOS_NOVEDAD = [...CAMPOS_SELECTOR, "eps", "arl"] as const;
export type CampoNovedad = (typeof CAMPOS_NOVEDAD)[number];

/**
 * Lo que trae GET /payroll/employees/summary (+ nombre de access_control): basta para todos los
 * buscadores y selectores de funcionario. Pick de IEmpleado, así que encaja donde se piden
 * CAMPOS_BUSQUEDA, CAMPOS_SELECTOR o CAMPOS_NOVEDAD.
 */
export const CAMPOS_RESUMEN = [...CAMPOS_NOVEDAD, "tipoDocumento", "unidad"] as const;
export type CampoResumen = (typeof CAMPOS_RESUMEN)[number];
export type IEmpleadoResumen = Pick<IEmpleado, CampoResumen>;
