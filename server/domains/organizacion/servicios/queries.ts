import "server-only";
import { cache } from "react";
import { servicioRepository } from "./repository";

export const getAsignacionesServicio = cache(() => servicioRepository.list());
