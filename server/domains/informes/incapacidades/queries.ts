import "server-only";
import { cache } from "react";
import { informeIncapacidadesRepository } from "./repository";

export const getInformeIncapacidades = cache(() => informeIncapacidadesRepository.obtener());
