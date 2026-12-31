import "server-only";
import { cache } from "react";
import { certificadoRepository } from "./repository";

export const getCertificado220 = cache((empleadoId: number, anio: number) => certificadoRepository.obtener(empleadoId, anio));
export const getCertificadoAnio = cache((anio: number) => certificadoRepository.anio(anio));
export const getClasificacionCertificado = cache(() => certificadoRepository.clasificacion());
export const getConceptosCertificado = cache(() => certificadoRepository.conceptos());
