import "server-only";
import { cache } from "react";
import { suplementariosRepository } from "./repository";

export const getSuplementarios = cache((anio: number, mes: number) => suplementariosRepository.obtener(anio, mes));
