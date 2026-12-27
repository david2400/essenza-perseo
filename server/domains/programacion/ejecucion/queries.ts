import "server-only";
import { cache } from "react";
import { ejecucionRepository } from "./repository";
import type { IFiltroEjecucion } from "./types";

/** El filtro viaja como JSON para que cache() lo compare por valor. */
export const getEjecucion = cache((filtro: string) => ejecucionRepository.obtener(JSON.parse(filtro) as IFiltroEjecucion));
