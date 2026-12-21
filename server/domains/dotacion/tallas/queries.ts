import "server-only";
import { cache } from "react";
import { tallasRepository } from "./repository";

export const getTiposArticuloDotacion = cache(() => tallasRepository.tiposArticulo());
export const getEmpleadosDotacion = cache((unidadId: number | null = null, areaId: number | null = null) => tallasRepository.empleados(unidadId, areaId));
