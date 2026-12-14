import "server-only";
import { cache } from "react";
import { estadisticaFuncionariosRepository } from "./repository";

export const getEstadisticaFuncionarios = cache(() => estadisticaFuncionariosRepository.obtener());
