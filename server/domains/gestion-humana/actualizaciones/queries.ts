import "server-only";
import { cache } from "react";
import { actualizacionRepository } from "./repository";

export const getActualizaciones = cache(() => actualizacionRepository.list());
export const getEstudiosPendientes = cache(() => actualizacionRepository.estudios());
