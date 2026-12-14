import "server-only";
import { cache } from "react";
import { viaticoRepository } from "./repository";
import type { EstadoViatico } from "./types";

export const getSolicitudesViaticos = cache((estado?: EstadoViatico) => viaticoRepository.list(estado));
export const getParametrosViaticos = cache(() => viaticoRepository.parametros());
