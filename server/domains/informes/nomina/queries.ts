import "server-only";
import { cache } from "react";
import { reporteNominaRepository } from "./repository";

export const getReporteNomina = cache((anio: number) => reporteNominaRepository.list(anio));
