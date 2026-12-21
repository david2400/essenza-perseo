import "server-only";
import { cache } from "react";
import { creditoRepository } from "./repository";

export const getTiposCreditoEstudio = cache(() => creditoRepository.tipos());
