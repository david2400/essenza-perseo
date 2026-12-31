import "server-only";
import { cache } from "react";
import { servicioRepository } from "./repository";

export const getServiciosOrganizacion = cache(() => servicioRepository.servicios());
export const getAsignacionesServicio = cache(() => servicioRepository.asignaciones());
