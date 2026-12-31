import "server-only";
import { cache } from "react";
import { permisoCentroRepository } from "./repository";

export const getPermisosCentro = cache(() => permisoCentroRepository.list());
