import "server-only";
import { cache } from "react";
import { incapacidadRepository } from "./repository";

export const getIncapacidades = cache(() => incapacidadRepository.list());
export const getAdministradorasIc = cache(() => incapacidadRepository.administradoras());
