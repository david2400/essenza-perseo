import "server-only";
import { cache } from "react";
import { vacacionRepository } from "./repository";

export const getEstadoVacaciones = cache(() => vacacionRepository.estado());
export const getVacacionesProgramadas = cache(() => vacacionRepository.programadas());
export const getHistorialVacaciones = cache((empleadoId: number) => vacacionRepository.historial(empleadoId));
