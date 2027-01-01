"use server";

import { handleError } from "@/server/lib/handlers";
import type { ActionResult } from "@/server/lib/types/action.type";
import { empleadoRepository } from "./repository";
import { recortarEmpleados } from "./lista";
import { ciudadesDePais } from "./lugares";
import { buscarProfesiones } from "./profesiones";
import type { ICiudadPais, IConyugeForm, IEmpleado, IEmpleadoEncontrado, IEmpleadoForm, IEstudioForm, IPersonaACargoForm, IProfesion, IResultadoFamilia } from "./types";

export async function guardarEmpleadoAction(datos: IEmpleadoForm, id?: number): Promise<ActionResult<IEmpleado>> {
  try {
    return { success: true, data: await empleadoRepository.save(datos, id) };
  } catch (error) {
    return handleError(error);
  }
}

/** Empleados para el buscador de la barra superior: solo lo que muestra, sin salario ni contrato. */
export async function getEmpleadosBuscadorAction(): Promise<ActionResult<IEmpleadoEncontrado[]>> {
  try {
    return { success: true, data: recortarEmpleados(await empleadoRepository.resumen(), ["id", "cedula", "nombre", "estado"]) };
  } catch (error) {
    return handleError(error);
  }
}

/** Reemplaza la foto del empleado (campo `file`): PUT `/clients/{id}/photo` de access_control. */
export async function guardarFotoEmpleadoAction(empleadoId: number, datos: FormData): Promise<ActionResult<true>> {
  try {
    const archivo = datos.get("file");
    if (!(archivo instanceof File) || archivo.size === 0) return { success: false, error: "La foto está vacía." };
    await empleadoRepository.guardarFoto(empleadoId, archivo);
    return { success: true, data: true };
  } catch (error) {
    return handleError(error);
  }
}

/** Busca en el catálogo CUOC de parametros por código o nombre (buscarProfesiones del PHP). */
export async function buscarProfesionesAction(texto: string): Promise<ActionResult<IProfesion[]>> {
  try {
    return { success: true, data: await buscarProfesiones(texto) };
  } catch (error) {
    return handleError(error);
  }
}

/** Reemplaza las profesiones (códigos CUOC) del empleado: PUT `/payroll/employees/{id}/professions`. */
export async function guardarProfesionesAction(empleadoId: number, codigos: string[]): Promise<ActionResult<string[]>> {
  try {
    return { success: true, data: await empleadoRepository.guardarProfesiones(empleadoId, codigos) };
  } catch (error) {
    return handleError(error);
  }
}

export async function guardarPersonaACargoAction(empleadoId: number, datos: IPersonaACargoForm, id?: number): Promise<ActionResult<IResultadoFamilia>> {
  try {
    return { success: true, data: await empleadoRepository.guardarPersonaACargo(empleadoId, datos, id) };
  } catch (error) {
    return handleError(error);
  }
}

export async function guardarConyugeAction(empleadoId: number, datos: IConyugeForm, id?: number): Promise<ActionResult<IResultadoFamilia>> {
  try {
    return { success: true, data: await empleadoRepository.guardarConyuge(empleadoId, datos, id) };
  } catch (error) {
    return handleError(error);
  }
}

export async function guardarEstudioAction(empleadoId: number, datos: IEstudioForm, id?: number): Promise<ActionResult<IResultadoFamilia>> {
  try {
    return { success: true, data: await empleadoRepository.guardarEstudio(empleadoId, datos, id) };
  } catch (error) {
    return handleError(error);
  }
}

/** Inactiva una persona a cargo, un cónyuge o un estudio: POST `/payroll/employees/{id}/{recurso}/{id}/deactivate`. */
export async function inactivarFamiliarAction(empleadoId: number, recurso: "dependents" | "spouses" | "education", id: number): Promise<ActionResult<true>> {
  try {
    await empleadoRepository.inactivarFamiliar(empleadoId, recurso, id);
    return { success: true, data: true };
  } catch (error) {
    return handleError(error);
  }
}

/** Ciudades de un país distinto de Colombia (`/catalogs/countries/{id}/cities`). */
export async function ciudadesPaisAction(pais: string): Promise<ActionResult<ICiudadPais[]>> {
  try {
    return { success: true, data: await ciudadesDePais(pais) };
  } catch (error) {
    return handleError(error);
  }
}
