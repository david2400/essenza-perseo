import "server-only";
import { cache } from "react";
import { inventarioDotacionRepository } from "./repository";

export const getArticulosDotacion = cache(() => inventarioDotacionRepository.articulos());
export const getSaldosDotacion = cache(() => inventarioDotacionRepository.saldos());
