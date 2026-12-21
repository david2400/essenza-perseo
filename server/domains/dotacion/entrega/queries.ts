import "server-only";
import { cache } from "react";
import { entregaRepository } from "./repository";

export const getPaquetesDotacion = cache(() => entregaRepository.paquetes());
export const getEntregasDotacion = cache(() => entregaRepository.entregas());
