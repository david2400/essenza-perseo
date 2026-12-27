"use server";

import {
  areasPrestacionAction,
  candidatosBonificacionAction,
  detallePrestacionAction,
  grabarBonificacionAction,
  listadoPrestacionAction,
  pendientesPrimaAction,
  personasAreaPrestacionAction,
  resultadoCesantiasAction,
  resultadoPrimasAction,
} from "@/server/domains/prestaciones/consultas";
import type { ConceptoPrestacion, IFiltroPrestacion, IGrabarBonificacion } from "@/server/domains/prestaciones/consultas";

export async function resultadoCesantiasServerAction(f: IFiltroPrestacion) {
  return resultadoCesantiasAction(f);
}
export async function resultadoPrimasServerAction(f: IFiltroPrestacion) {
  return resultadoPrimasAction(f);
}
export async function areasPrestacionServerAction(concepto: ConceptoPrestacion, f: IFiltroPrestacion) {
  return areasPrestacionAction(concepto, f);
}
export async function personasAreaPrestacionServerAction(concepto: ConceptoPrestacion, areaId: number, f: IFiltroPrestacion) {
  return personasAreaPrestacionAction(concepto, areaId, f);
}
export async function pendientesPrimaServerAction(anio: number, semestre: number, unidadId: number) {
  return pendientesPrimaAction(anio, semestre, unidadId);
}
export async function listadoPrestacionServerAction(tipo: "C" | "P", f: IFiltroPrestacion) {
  return listadoPrestacionAction(tipo, f);
}
export async function detallePrestacionServerAction(tipo: "C" | "P", empleadoId: number, anio: number, semestre: number) {
  return detallePrestacionAction(tipo, empleadoId, anio, semestre);
}
export async function candidatosBonificacionServerAction(clase: "quinquenio" | "extralegal", anio: number, semestre?: number) {
  return candidatosBonificacionAction(clase, anio, semestre);
}
export async function grabarBonificacionServerAction(clase: "quinquenio" | "extralegal", g: IGrabarBonificacion) {
  return grabarBonificacionAction(clase, g);
}
