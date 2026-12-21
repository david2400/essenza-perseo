import "server-only";
import { cache } from "react";
import { pilaRepository } from "./repository";

export const getPeriodosPila = cache(() => pilaRepository.periodosAbiertos());
export const getUnidadesPila = cache(() => pilaRepository.unidades());
export const getPlanillaPila = cache((anio: number, mes: number, unidadId: number | null) => pilaRepository.consultar(anio, mes, unidadId));
