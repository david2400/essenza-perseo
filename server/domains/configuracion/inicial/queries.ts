import "server-only";
import { cache } from "react";
import { inicialRepository } from "./repository";

export const getEstadoInicial = cache(() => inicialRepository.consultar());
export const getEmpresasOrigen = cache(() => inicialRepository.empresas());
