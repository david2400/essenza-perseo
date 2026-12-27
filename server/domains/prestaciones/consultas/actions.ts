"use server";

import { handleError } from "@/server/lib/handlers";
import type { ActionResult } from "@/server/lib/types/action.type";
import { consultaPrestacionRepository as r } from "./repository";
import type {
  ConceptoPrestacion,
  IAreaPrestacion,
  ICandidatoBonificacion,
  IDetallePrestacion,
  IFilaListadoPrestacion,
  IFiltroPrestacion,
  IGrabarBonificacion,
  IPendientePrima,
  IPersonaAreaPrestacion,
  IResultadoBonificacion,
  IResultadoCesantias,
  IResultadoPrimas,
} from "./types";

async function ejecutar<T>(fn: () => Promise<T>): Promise<ActionResult<T>> {
  try {
    return { success: true, data: await fn() };
  } catch (error) {
    return handleError(error);
  }
}

export async function resultadoCesantiasAction(f: IFiltroPrestacion): Promise<ActionResult<IResultadoCesantias>> {
  return ejecutar(() => r.resultadoCesantias(f));
}
export async function resultadoPrimasAction(f: IFiltroPrestacion): Promise<ActionResult<IResultadoPrimas>> {
  return ejecutar(() => r.resultadoPrimas(f));
}
export async function areasPrestacionAction(concepto: ConceptoPrestacion, f: IFiltroPrestacion): Promise<ActionResult<IAreaPrestacion[]>> {
  return ejecutar(() => r.areas(concepto, f));
}
export async function personasAreaPrestacionAction(concepto: ConceptoPrestacion, areaId: number, f: IFiltroPrestacion): Promise<ActionResult<IPersonaAreaPrestacion[]>> {
  return ejecutar(() => r.personasArea(concepto, areaId, f));
}
export async function pendientesPrimaAction(anio: number, semestre: number, unidadId: number): Promise<ActionResult<IPendientePrima[]>> {
  return ejecutar(() => r.pendientesPrima(anio, semestre, unidadId));
}
export async function listadoPrestacionAction(tipo: "C" | "P", f: IFiltroPrestacion): Promise<ActionResult<IFilaListadoPrestacion[]>> {
  return ejecutar(() => r.listado(tipo, f));
}
export async function detallePrestacionAction(tipo: "C" | "P", empleadoId: number, anio: number, semestre: number): Promise<ActionResult<IDetallePrestacion>> {
  return ejecutar(() => r.detalle(tipo, empleadoId, anio, semestre));
}
export async function candidatosBonificacionAction(clase: "quinquenio" | "extralegal", anio: number, semestre?: number): Promise<ActionResult<ICandidatoBonificacion[]>> {
  return ejecutar(() => r.candidatos(clase, anio, semestre));
}
export async function grabarBonificacionAction(clase: "quinquenio" | "extralegal", g: IGrabarBonificacion): Promise<ActionResult<IResultadoBonificacion>> {
  return ejecutar(() => r.grabar(clase, g));
}
