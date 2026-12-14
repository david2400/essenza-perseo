import "server-only";
import { cache } from "react";
import { contratoRepository } from "./repository";

export const getContratos = cache(() => contratoRepository.list());
export const getContratosEmpleado = cache((empleadoId: number) => contratoRepository.porEmpleado(empleadoId));
