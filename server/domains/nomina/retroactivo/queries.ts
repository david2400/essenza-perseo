import "server-only";
import { cache } from "react";
import { retroactivoRepository } from "./repository";

export const getConceptosRetroactivo = cache(() => retroactivoRepository.conceptos());
export const getEquivalenciasRetroactivo = cache(() => retroactivoRepository.equivalencias());
