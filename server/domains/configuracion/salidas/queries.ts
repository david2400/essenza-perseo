import "server-only";
import { cache } from "react";
import { salidaRepository } from "./repository";

export const getPerfilSalidas = cache(() => salidaRepository.consultar());
