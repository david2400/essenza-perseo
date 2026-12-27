import "server-only";
import { cache } from "react";
import { informeIncapacidadesRepository } from "./repository";
import type { AlcanceIc } from "./types";

export const getInformeIncapacidades = cache(() => informeIncapacidadesRepository.obtener());
export const getInformeIc = cache((alcance: AlcanceIc) => informeIncapacidadesRepository.informe(alcance));
export const getPoblacionIc = cache((alcance: AlcanceIc, anio: number, mes: number) => informeIncapacidadesRepository.poblacion(alcance, anio, mes));
