import "server-only";
import { cache } from "react";
import { novedadRepository } from "./repository";

export const getNovedades = cache(() => novedadRepository().list());
export const getConceptosNovedad = cache(() => novedadRepository().conceptos());
export const getFrecuenciasNovedad = cache(() => novedadRepository().frecuencias());
