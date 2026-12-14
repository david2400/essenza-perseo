import "server-only";
import { cache } from "react";
import { incapacidadRepository } from "./repository";

export const getIncapacidades = cache(() => incapacidadRepository.list());
