import "server-only";
import { cache } from "react";
import { viaticoRepository } from "./repository";

export const getSolicitudesViaticos = cache((estado: "P" | "A" | "T" = "T", desde: string | null = null) => viaticoRepository.listar(estado, desde));
export const getParametrosViaticos = cache(() => viaticoRepository.parametros());
export const getDepartamentos = cache(() => viaticoRepository.departamentos());
