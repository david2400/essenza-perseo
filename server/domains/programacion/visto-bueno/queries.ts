import "server-only";
import { cache } from "react";
import { voboRepository } from "./repository";
import type { IFiltroVoBo } from "./types";

/** El filtro viaja como JSON para que cache() lo compare por valor. */
export const getVoBo = cache((filtro: string) => voboRepository.obtener(JSON.parse(filtro) as IFiltroVoBo));
