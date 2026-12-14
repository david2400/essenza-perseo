import "server-only";
import { cache } from "react";
import { fechaCierreRepository } from "./repository";

export const getAniosCierre = cache(() => fechaCierreRepository.anios());
export const getFechasCierre = cache((anio: number) => fechaCierreRepository.list(anio));
