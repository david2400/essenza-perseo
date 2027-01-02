import "server-only";
import { cache } from "react";
import { reglaEmpresaRepository } from "./repository";

export const getReglasEmpresa = cache((mes: string) => reglaEmpresaRepository.consultar(mes));
