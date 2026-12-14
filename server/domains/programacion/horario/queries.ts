import "server-only";
import { cache } from "react";
import { horarioRepository } from "./repository";

export const getAreasProgramacion = cache(() => horarioRepository.areas());
export const getProgramacion = cache((area: string) => horarioRepository.obtener(area));
