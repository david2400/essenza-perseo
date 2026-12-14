import "server-only";
import { cache } from "react";
import { bloqueoRepository } from "./repository";

export const getBloqueos = cache(() => bloqueoRepository.list());
export const getProgramadores = cache(() => bloqueoRepository.programadores());
