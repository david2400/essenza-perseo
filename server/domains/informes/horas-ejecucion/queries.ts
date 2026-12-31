import "server-only";
import { cache } from "react";
import { horasEjecucionRepository } from "./repository";
import type { IFiltroHorasEjecucion } from "./types";

export const getHorasEjecucion = cache((f: IFiltroHorasEjecucion) => horasEjecucionRepository.obtener(f));
