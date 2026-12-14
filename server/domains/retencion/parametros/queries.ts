import "server-only";
import { cache } from "react";
import { parametroRetencionRepository } from "./repository";

export const getParametrosRetencion = cache(() => parametroRetencionRepository.list());
export const getRangosRetencion = cache(() => parametroRetencionRepository.rangos());
