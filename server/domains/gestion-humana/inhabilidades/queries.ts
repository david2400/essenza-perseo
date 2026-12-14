import "server-only";
import { cache } from "react";
import { inhabilidadRepository } from "./repository";

export const getInhabilidades = cache(() => inhabilidadRepository.list());
