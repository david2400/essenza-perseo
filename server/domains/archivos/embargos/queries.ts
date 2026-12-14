import "server-only";
import { cache } from "react";
import { embargoPlanoRepository } from "./repository";

export const getEmbargosPlano = cache(() => embargoPlanoRepository.list());
