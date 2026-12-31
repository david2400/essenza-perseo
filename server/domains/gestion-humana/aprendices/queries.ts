import "server-only";
import { cache } from "react";
import { aprendizRepository } from "./repository";

export const getPeriodosAprendiz = cache(() => aprendizRepository.list());
