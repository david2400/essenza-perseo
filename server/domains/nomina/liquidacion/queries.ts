import "server-only";
import { cache } from "react";
import { liquidacionRepository } from "./repository";

export const getLiquidacionesPendientes = cache(() => liquidacionRepository.pendientes());
export const getLiquidacion = cache((contratoId: number) => liquidacionRepository.detalle(contratoId));
