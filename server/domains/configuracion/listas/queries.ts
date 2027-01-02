import "server-only";
import { cache } from "react";
import { listaEmpresaRepository } from "./repository";

export const getListasEmpresa = cache(() => listaEmpresaRepository.consultar());
