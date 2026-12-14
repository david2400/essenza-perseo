import "server-only";
import { cache } from "react";
import { entregaDotacionRepository } from "./repository";

export const getEntregasDotacion = cache(() => entregaDotacionRepository.list());
export const getContabilizacionDotacion = cache((anio: number, mes: number) => entregaDotacionRepository.contabilizacion(anio, mes));
