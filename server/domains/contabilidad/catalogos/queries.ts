import "server-only";
import { cache } from "react";
import { catalogoContableRepository } from "./repository";

export const getPlanesCuentas = cache(() => catalogoContableRepository.planes());
export const getFilasPlan = cache(() => catalogoContableRepository.filasPlan());
export const getGruposConceptos = cache(() => catalogoContableRepository.grupos());
export const getDistribuciones = cache(() => catalogoContableRepository.distribuciones());
export const getConceptosContables = cache(() => catalogoContableRepository.conceptos());
export const getCentrosContables = cache(() => catalogoContableRepository.centros());
