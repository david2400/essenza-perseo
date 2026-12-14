import "server-only";
import { cache } from "react";
import { certificadoRepository } from "./repository";

export const getCertificado220 = cache((empleadoId: number, anio: number) => certificadoRepository.obtener(empleadoId, anio));
