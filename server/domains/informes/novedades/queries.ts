import "server-only";
import { cache } from "react";
import { reporteNovedadesRepository } from "./repository";

export const getReporteNovedades = cache(() => reporteNovedadesRepository.list());
