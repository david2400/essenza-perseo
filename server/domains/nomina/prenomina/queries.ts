import "server-only";
import { cache } from "react";
import { prenominaRepository } from "./repository";

export const getPrenomina = cache(() => prenominaRepository.filas());
