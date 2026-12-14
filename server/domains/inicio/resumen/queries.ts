import "server-only";
import { cache } from "react";
import { resumenRepository } from "./repository";

export const getResumenInicio = cache(() => resumenRepository.obtener());
