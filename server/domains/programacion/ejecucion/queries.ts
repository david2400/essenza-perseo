import "server-only";
import { cache } from "react";
import { ejecucionRepository } from "./repository";

export const getEjecucion = cache(() => ejecucionRepository.list());
