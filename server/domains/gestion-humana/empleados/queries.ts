import "server-only";
import { cache } from "react";
import { empleadoRepository } from "./repository";
import type { IFiltroEmpleados } from "./types";

export const getEmpleados = cache((filtro?: IFiltroEmpleados) => empleadoRepository.list(filtro));
export const getEmpleadoById = cache((id: number) => empleadoRepository.getById(id));
export const getHojaVida = cache((id: number) => empleadoRepository.getHojaVida(id));
export const getEmpleadosResumen = cache(() => empleadoRepository.resumen());
