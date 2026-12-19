import "server-only";
import { cache } from "react";
import { inhabilidadRepository } from "./repository";

export const getInhabilidades = cache((anio: number, mes: number) => inhabilidadRepository.list({ anio, mes }));
