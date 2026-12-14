import "server-only";
import { cache } from "react";
import { periodoRepository } from "./repository";

export const getPeriodos = cache(() => periodoRepository.list());
export const getPeriodoActual = cache(() => periodoRepository.actual());
