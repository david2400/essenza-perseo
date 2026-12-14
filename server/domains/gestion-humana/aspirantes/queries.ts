import "server-only";
import { cache } from "react";
import { aspiranteRepository } from "./repository";

export const getAspirantes = cache(() => aspiranteRepository.list());
export const getAspiranteById = cache((id: number) => aspiranteRepository.getById(id));
