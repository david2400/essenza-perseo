import "server-only";
import { cache } from "react";
import { fechaCierreRepository } from "./repository";
import type { IFiltroCierre } from "./types";

export const getFechasCierre = cache((f: IFiltroCierre) => fechaCierreRepository.list(f));
export const getJornadasCierre = cache(() => fechaCierreRepository.jornadas());
