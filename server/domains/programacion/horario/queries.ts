import "server-only";
import { cache } from "react";
import { horarioRepository } from "./repository";
import type { IFiltroHorario } from "./types";

export const getProgramacion = cache((anio: number, mes: number, unidadId: number | null, areaId: number | null, empleadoId: number | null) =>
  horarioRepository.obtener({ anio, mes, unidadId, areaId, empleadoId } satisfies IFiltroHorario),
);
