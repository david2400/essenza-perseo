import "server-only";
import { cache } from "react";
import { pilaRepository } from "./repository";

export const getResumenPila = cache((anio: number, mes: number, planilla: "E" | "K") => pilaRepository.resumen(anio, mes, planilla));
