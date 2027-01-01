import "server-only";
import { prenominaRepository } from "./repository";
import type { IFiltroPrenomina } from "./types";

export const getPrenomina = (filtro: IFiltroPrenomina) => prenominaRepository.filas(filtro);
export const getFrecuenciasPago = () => prenominaRepository.frecuencias();
