import "server-only";
import { cache } from "react";
import { parametroNominaRepository } from "./repository";

export const getParametrosNomina = cache(() => parametroNominaRepository.list());
