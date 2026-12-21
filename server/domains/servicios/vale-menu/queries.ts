import "server-only";
import { cache } from "react";
import { valeMenuRepository } from "./repository";

export const getCentrosMenu = cache(() => valeMenuRepository.centros());
export const getEmpleadosMenu = cache(() => valeMenuRepository.empleados());
export const getEntregasHoyMenu = cache(() => valeMenuRepository.entregasHoy());
export const getParametrosContablesMenu = cache(() => valeMenuRepository.parametros());
