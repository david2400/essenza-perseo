import "server-only";
import { cache } from "react";
import { valorLeyRepository } from "./repository";

export const getValoresLey = cache((mes: string) => valorLeyRepository.consultar(mes));
export const getFestivos = cache((anio: number) => valorLeyRepository.festivos(anio));
